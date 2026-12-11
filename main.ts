import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const line =
  "Because my laptop has FEATURE_FLAG=please_work in .env.local and a cached admin login from Tuesday — both expired at 9:04 a.m. on the CEO's screen share, right after I said 'watch this.'";

function validate(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 200) throw new Error("length out of range");
  if (text.includes("\n") || text.includes("\r")) throw new Error("must be one line");
  if (text.trim().length === 0) throw new Error("must not be blank");
  if (text !== text.trim()) throw new Error("no leading/trailing whitespace");
  // Reject control characters (the em dash and apostrophes are fine).
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) throw new Error("control character in line");
  }
  // Specificity gate: exact differing thing, exact hour, exact person watching.
  for (const term of ["laptop", "FEATURE_FLAG=please_work", ".env.local", "CEO"]) {
    if (!text.includes(term)) throw new Error(`missing theme term: ${term}`);
  }
  if (!/\b\d{1,2}:\d{2} [ap]\.m\./.test(text)) throw new Error("missing exact hour");
}

validate(line);
const out = "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, line, "utf8");
const back = readFileSync(out);
if (!back.equals(Buffer.from(line, "utf8"))) {
  console.error("read-back mismatch");
  process.exit(1);
}
console.log(`wrote ${line.length} chars to ${out}`);
