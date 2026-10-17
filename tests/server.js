// Tiny static server for the tests. Serves the site files from the repo root.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const hidden = new Set(["node_modules", "tests", "coverage", "test-results", "playwright-report"]);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const relative = decodeURIComponent(pathname).replace(/^\/+/, "") || "index.html";
  const file = resolve(root, relative);
  const parts = relative.split("/");
  const blocked = !file.startsWith(root + sep) || parts.some((p) => p.startsWith(".") || hidden.has(p));
  if (blocked) {
    res.writeHead(403).end("Forbidden");
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(4173);
