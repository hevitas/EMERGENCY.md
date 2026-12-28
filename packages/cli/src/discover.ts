import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const FILENAME = "EMERGENCY.md";

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "dist",
  "coverage",
  ".next",
  ".turbo",
]);

async function walk(dir: string, out: string[]): Promise<void> {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      await walk(full, out);
      continue;
    }
    if (entry.isFile() && entry.name === FILENAME) {
      out.push(full);
    }
  }
}

export async function discoverEmergencyFiles(
  paths: string[],
): Promise<string[]> {
  const found = new Set<string>();

  for (const input of paths) {
    const resolved = path.resolve(input);
    let info;
    try {
      info = await stat(resolved);
    } catch {
      continue;
    }

    if (info.isFile()) {
      if (path.basename(resolved) === FILENAME) {
        found.add(resolved);
      }
      continue;
    }

    if (info.isDirectory()) {
      const files: string[] = [];
      await walk(resolved, files);
      for (const file of files) found.add(file);
    }
  }

  return [...found].sort();
}
