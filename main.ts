// Approach: validate each line in a single byte scan, folding the rearranged IBAN digits into a mod-97 remainder without building big integers.
// Bulk IBAN checksum validator.
//
// Reads the single input file in MAKEFUN_INPUT_DIR (fallback /input) and
// writes one answer line per input line to the matching .out file in
// MAKEFUN_OUTPUT_DIR (fallback /output).
//
// Rule per line: strip spaces, upper-case. If the first two characters are
// not both A-Z the answer is "XX INVALID". Otherwise CC is those letters and
// the line is valid iff it is 15-34 characters, matches
// /^[A-Z]{2}\d{2}[A-Z0-9]+$/, and the rearranged number (first 4 chars moved
// to the end, letters A-Z replaced by 10-35) is 1 mod 97. No country table.
//
// Speed notes: one pass over the raw input bytes, answers written straight
// into a preallocated buffer, and the mod-97 reduction is deferred by
// accumulating up to 15 converted digits in a double (exact below 2^53)
// before folding them in. Lines already known invalid (bad leading
// characters, a letter in the check digits, over 34 characters, junk) skip
// to the next newline with Buffer.indexOf instead of scanning byte by byte. The rearrangement needs no second pass: the first
// four characters always convert to exactly 6 digits (letter letter digit
// digit), so with A = that 6-digit value and B = the converted rest,
// rearranged = B * 10^6 + A, and 10^6 mod 97 = 27.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + name);
const n = buf.length;

// POW[k] = 10^k mod 97, for folding a k-digit chunk into the remainder.
const POW = [1, 10, 3, 30, 9, 90, 27, 76, 81, 34, 49, 5, 50, 15, 53, 45];

let out = Buffer.allocUnsafe(n + 1024);
let o = 0;
let i = 0;

while (i < n) {
  if (o + 11 > out.length) {
    const bigger = Buffer.allocUnsafe(out.length * 2 + 1024);
    out.copy(bigger);
    out = bigger;
  }

  let c0 = 88; // 'X'
  let c1 = 88;
  let valid = false;

  line: {
    // First non-space character: must be an ASCII letter.
    let b = 32;
    while (i < n && b === 32) b = buf[i++];
    if (b === 32 || b === 10) break line; // empty / spaces-only line
    let l = b | 32;
    if (l < 97 || l > 122) {
      const j = buf.indexOf(10, i);
      i = j < 0 ? n : j + 1;
      break line;
    }
    c0 = l - 32;

    // Second non-space character: must also be an ASCII letter, else XX.
    b = 32;
    while (i < n && b === 32) b = buf[i++];
    l = b | 32;
    if (l < 97 || l > 122) {
      c0 = 88;
      if (b !== 32 && b !== 10) {
        const j = buf.indexOf(10, i);
        i = j < 0 ? n : j + 1;
      }
      break line;
    }
    c1 = l - 32;

    // Two check digits.
    let d2 = 0;
    let d3 = 0;
    for (let k = 0; k < 2; k++) {
      b = 32;
      while (i < n && b === 32) b = buf[i++];
      if (b < 48 || b > 57) {
        if (b !== 32 && b !== 10) {
          const j = buf.indexOf(10, i);
          i = j < 0 ? n : j + 1;
        }
        break line;
      }
      if (k === 0) d2 = b - 48;
      else d3 = b - 48;
    }

    // Rest of the line: accumulate converted digits in chunks.
    let count = 4;
    let chunk = 0;
    let nd = 0; // digits currently in chunk
    let rem = 0; // mod-97 remainder of everything folded so far
    while (i < n) {
      b = buf[i++];
      if (b >= 48 && b <= 57) {
        if (++count > 34) {
          const j = buf.indexOf(10, i);
          i = j < 0 ? n : j + 1;
          break line;
        }
        if (nd > 12) {
          rem = (rem * POW[nd] + chunk) % 97;
          chunk = 0;
          nd = 0;
        }
        chunk = chunk * 10 + (b - 48);
        nd++;
      } else if ((l = b | 32) >= 97 && l <= 122) {
        if (++count > 34) {
          const j = buf.indexOf(10, i);
          i = j < 0 ? n : j + 1;
          break line;
        }
        if (nd > 12) {
          rem = (rem * POW[nd] + chunk) % 97;
          chunk = 0;
          nd = 0;
        }
        chunk = chunk * 100 + (l - 87); // A=10 .. Z=35
        nd += 2;
      } else if (b === 32) {
        continue;
      } else if (b === 10) {
        break;
      } else {
        const j = buf.indexOf(10, i);
        i = j < 0 ? n : j + 1;
        break line;
      }
    }

    if (count >= 15) {
      const bMod = nd ? (rem * POW[nd] + chunk) % 97 : rem;
      const a = (((c0 - 55) * 100 + (c1 - 55)) * 10 + d2) * 10 + d3;
      valid = (bMod * 27 + a) % 97 === 1;
    }
  }

  out[o] = c0;
  out[o + 1] = c1;
  out[o + 2] = 32;
  if (valid) {
    out[o + 3] = 86; // VALID\n
    out[o + 4] = 65;
    out[o + 5] = 76;
    out[o + 6] = 73;
    out[o + 7] = 68;
    out[o + 8] = 10;
    o += 9;
  } else {
    out[o + 3] = 73; // INVALID\n
    out[o + 4] = 78;
    out[o + 5] = 86;
    out[o + 6] = 65;
    out[o + 7] = 76;
    out[o + 8] = 73;
    out[o + 9] = 68;
    out[o + 10] = 10;
    o += 11;
  }
}

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(outDir + '/' + outName, out.subarray(0, o));
