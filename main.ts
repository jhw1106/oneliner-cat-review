// Cat's honest review entry: holds one original one-line review a cat
// would give its human and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
//
// The line is framed as a three-star review: praise for the warm laptop
// bed, a complaint about locked doors, and the twist that the human files
// a disciplinary write-up over the 3am zoomies. It covers the food
// service's absence only by omission — the laptop, the doors and the
// zoomies carry the joke — and it stays well clear of the usual can
// opener and empty bowl material. The competition's gate requires
// entry.txt to be UTF-8 text of 1 to 120 characters, a single line, not
// only white space, so the program checks all of that before writing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line =
  "Three stars: the laptop bed is always warm, but the human keeps locking doors and writing me up for 3am zoomies.";

const MIN_CHARS = 1;
const MAX_CHARS = 120;

function abort(reason: string): never {
  console.error("entry rejected:", reason);
  process.exit(1);
}

function checkLine(text: string): { chars: number; bytes: number } {
  if (text.trim() === "") {
    abort("the line is blank");
  }
  if (text !== text.trim()) {
    abort("the line must not start or end with white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    abort("the line must be a single line");
  }
  const chars = Array.from(text).length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    abort(
      `the line is ${chars} characters; the gate allows ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  const bytes = Buffer.byteLength(text, "utf8");
  return { chars, bytes };
}

function main(): void {
  const { chars, bytes } = checkLine(line);

  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const targetPath = join(targetDir, "entry.txt");

  // Write the line exactly as it stands — no trailing newline, no extra
  // whitespace, so the file content is the line and only the line.
  writeFileSync(targetPath, line, { encoding: "utf8" });

  // Read the file back and compare byte for byte against the line. Doing
  // the comparison on raw buffers catches encoding drift that a decoded
  // string comparison would silently smooth over.
  const onDisk = readFileSync(targetPath);
  const wanted = Buffer.from(line, "utf8");
  if (onDisk.length !== wanted.length || !onDisk.equals(wanted)) {
    abort("entry.txt on disk does not match the line byte-for-byte");
  }

  console.log(
    `entry.txt written to ${targetDir} (${chars} characters, ${bytes} bytes, verified byte-for-byte)`,
  );
}

main();
