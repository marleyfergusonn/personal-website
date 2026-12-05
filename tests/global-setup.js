import { mkdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// Start every run with an empty coverage folder.
export default async function globalSetup() {
  const dir = fileURLToPath(new URL("../coverage/", import.meta.url));
  await rm(dir, { recursive: true, force: true });
  await mkdir(`${dir}raw`, { recursive: true });
}
