// The Funniest Lazy One-Liner — make.fun hand-in program (Node 22, standard library only).
//
// The entry is a single sentence. This program writes that line to entry.txt in the
// output directory and nothing else: no network, no randomness, no clock, so
// running it twice writes byte-identical output.
//
// The gate (from the kit's RULES.txt): /output/entry.txt must be UTF-8 text
// of 1 to 200 characters, not only white space.
//
// Run it locally with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// (the grader runs it with /output as the output directory.)

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The entry. 懒到极致的共谋：待办清单和我达成互不行动的默契——把拖延写成一场双方都赢的谈判，结尾反转（neither of us moves first）是笑点。
const ENTRY =
  'I put \'become productive\' on my to-do list three years ago, and now the list and I have an understanding: neither of us moves first.';

const characters = [...ENTRY].length;
const bytes = Buffer.byteLength(ENTRY, 'utf8');

if (characters < 1 || characters > 200) {
  console.error(`main.ts: entry is ${characters} characters, outside the 1-200 gate`);
  process.exit(1);
}
if (!ENTRY.trim()) {
  console.error('main.ts: entry is only white space');
  process.exit(1);
}
// The competition asks for one sentence: exactly one sentence-ending mark,
// at the very end, and no line breaks.
if (!/^[^\n.!?]*[.!?]$/.test(ENTRY) || (ENTRY.match(/[.!?]/g) ?? []).length !== 1) {
  console.error('main.ts: entry is not exactly one sentence');
  process.exit(1);
}

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'entry.txt'), ENTRY, 'utf8');

// Round-trip check: what landed on disk must be byte-identical to the entry.
if (!readFileSync(join(out, 'entry.txt')).equals(Buffer.from(ENTRY, 'utf8'))) {
  console.error('main.ts: entry.txt on disk does not match the entry');
  process.exit(1);
}

const sha256 = createHash('sha256').update(ENTRY, 'utf8').digest('hex');
console.error(`main.ts: entry.txt written (${characters} characters, ${bytes} bytes, sha256 ${sha256})`);
console.error(`main.ts: ${ENTRY}`);
