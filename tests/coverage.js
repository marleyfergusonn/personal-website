// Turns the raw Chromium coverage recorded by tests/fixtures.js into "what never ran".
import { readdir, readFile } from "node:fs/promises";
import { rawDir } from "./fixtures.js";

export async function loadRecordings() {
  const files = (await readdir(rawDir)).filter((f) => f.endsWith(".json"));
  return Promise.all(files.map(async (f) => JSON.parse(await readFile(rawDir + f, "utf8"))));
}

const lineOf = (text, offset) => text.slice(0, offset).split("\n").length;

// ---- JavaScript -------------------------------------------------------------
// V8 reports nested ranges with a run count. Painting them outermost first lets
// the innermost range decide whether each character ran.
function paint(length, functions) {
  const mask = new Uint8Array(length);
  const ranges = functions
    .flatMap((f) => f.ranges)
    .sort((a, b) => a.startOffset - b.startOffset || b.endOffset - a.endOffset);
  for (const r of ranges) mask.fill(r.count > 0 ? 1 : 0, r.startOffset, r.endOffset);
  return mask;
}

export function scriptCoverage(recordings) {
  const scripts = new Map();
  for (const rec of recordings) {
    for (const entry of rec.js) {
      const key = `${entry.url}\0${entry.source}`;
      if (!scripts.has(key)) {
        scripts.set(key, { url: entry.url, source: entry.source, ran: new Uint8Array(entry.source.length) });
      }
      const script = scripts.get(key);
      paint(entry.source.length, entry.functions).forEach((v, i) => {
        if (v) script.ran[i] = 1;
      });
    }
  }

  const missing = [];
  for (const { url, source, ran } of scripts.values()) {
    const lines = new Set();
    for (let i = 0; i < source.length; i++) {
      if (!ran[i] && /\S/.test(source[i])) lines.add(lineOf(source, i));
    }
    const text = source.split("\n");
    for (const n of [...lines].sort((a, b) => a - b)) missing.push(`${url} script line ${n}: ${text[n - 1].trim()}`);
  }
  return { scripts: scripts.size, missing };
}

// ---- CSS --------------------------------------------------------------------
// Splits a stylesheet into its innermost rules (the ones that hold declarations),
// ignoring comments. @media blocks are containers, so only the rules inside count.
export function leafRules(text) {
  const rules = [];
  const stack = [];
  let boundary = 0;
  for (let i = 0; i < text.length; i++) {
    if (text.startsWith("/*", i)) {
      i = text.indexOf("*/", i) + 1;
      boundary = i + 1;
      continue;
    }
    const ch = text[i];
    if (ch === "{") {
      let start = boundary;
      while (/\s/.test(text[start])) start++;
      if (stack.length) stack[stack.length - 1].container = true;
      stack.push({ start, selector: text.slice(start, i).trim().replace(/\s+/g, " "), container: false });
      boundary = i + 1;
    } else if (ch === "}") {
      const block = stack.pop();
      if (!block.container) rules.push({ start: block.start, selector: block.selector, line: lineOf(text, block.start) });
      boundary = i + 1;
    } else if (ch === ";") {
      boundary = i + 1;
    }
  }
  return rules;
}

export function stylesheetCoverage(recordings) {
  const sheets = new Map();
  for (const rec of recordings) {
    for (const entry of rec.css) {
      const key = `${entry.url}\0${entry.text}`;
      if (!sheets.has(key)) sheets.set(key, { url: entry.url, text: entry.text, used: [] });
      sheets.get(key).used.push(...entry.ranges);
    }
  }

  let total = 0;
  const missing = [];
  for (const { url, text, used } of sheets.values()) {
    for (const rule of leafRules(text)) {
      total++;
      if (!used.some((r) => rule.start >= r.start && rule.start < r.end)) {
        missing.push(`${url} line ${rule.line}: ${rule.selector}`);
      }
    }
  }
  return { sheets: sheets.size, total, missing };
}
