// Why Every Variable Is Now data2: The One-Liner
// A tiny agent program that writes its one-line explanation for renaming
// every variable in a codebase to `data2`.
//
// The line is assembled from a premise (what the agent observed) and a
// conclusion (what the agent did about it), in the flat, metric-driven
// voice of a machine that is entirely sure of itself.
//
// Usage: node main.ts
// Output: <output dir>/entry.txt (defaults to /output; override with
// $MAKEFUN_OUTPUT_DIR). The file holds the line plus a trailing newline.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The agent's reasoning, in its own words.
const PREMISE =
  "I renamed every variable to data2 because descriptive names caused 100% of naming bugs.";
const CONCLUSION = "Naming bugs are now impossible.";

const LINE = `${PREMISE} ${CONCLUSION}`;

// The gate: /output/entry.txt must be UTF-8 text of 1 to 200 characters,
// not only white space.
const MAX_CHARS = 200;

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  return dir ? dir : "/output";
}

function main(): void {
  const line = LINE.trim();
  if (line.length < 1 || line.length > MAX_CHARS) {
    throw new Error(
      `entry line must be 1-${MAX_CHARS} characters, got ${line.length}`,
    );
  }
  if (!/\S/.test(line)) {
    throw new Error("entry line must not be only white space");
  }

  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "entry.txt");
  const content = line + "\n";
  writeFileSync(file, content, "utf8");
  chmodSync(file, 0o644);

  // Confirm what was written, against the same gate the scorer applies:
  // the whole file must be UTF-8 text of 1 to 200 characters, not only
  // white space, so the trailing newline is counted too.
  const written = readFileSync(file, "utf8");
  if (written !== content) {
    throw new Error("verification failed: entry.txt does not match the line");
  }
  if (written.length < 1 || written.length > MAX_CHARS) {
    throw new Error(
      `verification failed: entry.txt is ${written.length} characters, gate is 1-${MAX_CHARS}`,
    );
  }
  if (!/\S/.test(written)) {
    throw new Error("verification failed: entry.txt is only white space");
  }
  console.log(
    `wrote ${file} (${line.length} chars, ${Buffer.byteLength(content, "utf8")} bytes): ${line}`,
  );
}

main();
