// The Funniest Lazy One-Liner — make.fun entry writer.
//
// Writes one lazy one-liner to entry.txt inside the output directory and
// nothing else. Pure Node 22 standard library: no network access, no random
// numbers, no timestamps, so two runs produce byte-identical files.
//
// The kit's gate for /output/entry.txt: UTF-8 text, 1 to 200 characters,
// not blank. This program checks the line against that gate before writing,
// then reads the file back to confirm what landed on disk.
//
// Local run:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// (The grader runs it with /output as the output directory.)

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LENGTH = 200;

// The entry: a to-do list and its owner reach a mutual non-aggression pact.
// Three years of "become productive" sitting untouched, and the punchline is
// the truce itself — neither side moves first.
const LINE =
  "I put 'become productive' on my to-do list three years ago, and now the list and I have an understanding: neither of us moves first.";

function fail(message: string): never {
  console.error(`entry: ${message}`);
  process.exit(1);
}

function validate(line: string): void {
  const charCount = [...line].length;
  if (charCount < 1 || charCount > MAX_LENGTH) {
    fail(`line is ${charCount} characters, outside the 1-${MAX_LENGTH} gate`);
  }
  if (line.trim().length === 0) {
    fail("line is only white space");
  }
  if (line !== line.trim()) {
    fail("line has leading or trailing white space");
  }
  // One sentence only: a single sentence-ending mark, sitting at the end,
  // and no line breaks anywhere in the line.
  const closers = line.match(/[.!?]/g) ?? [];
  if (line.includes("\n") || closers.length !== 1 || !/[.!?]$/.test(line)) {
    fail("line is not exactly one sentence");
  }
}

function main(): void {
  validate(LINE);
  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(targetDir, { recursive: true });
  const target = join(targetDir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  // Read it back: the bytes on disk must match the line exactly.
  const onDisk = readFileSync(target);
  if (!onDisk.equals(Buffer.from(LINE, "utf8"))) {
    fail("entry.txt on disk does not match the line");
  }
  const digest = createHash("sha256").update(LINE, "utf8").digest("hex");
  console.error(
    `entry: wrote entry.txt (${[...LINE].length} chars, ${Buffer.byteLength(LINE, "utf8")} bytes, sha256 ${digest})`,
  );
}

main();
