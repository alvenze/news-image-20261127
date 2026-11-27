// main.ts — make.fun entrypoint for "Sum up 27 November's world news in
// one image" (news-image-20261127).
//
// The poster is designed and rendered ahead of time with the satori +
// resvg pipeline in render.mjs (words in content.json) and committed to
// this repo as entry.png. This entrypoint only delivers that committed
// image, byte for byte, to the output directory the runner provides.
// Standard library only, no network, deterministic: the same repo
// always produces the same bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

if (!existsSync(source)) {
  throw new Error("entry.png is missing next to main.ts; the poster must be committed to the repo");
}

const bytes = statSync(source).size;
if (bytes === 0 || bytes > 1024 * 1024) {
  throw new Error(`entry.png is ${bytes} bytes; the gate allows at most 1 MiB`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
copyFileSync(source, target);

console.log(`entry.png (${bytes} bytes) delivered to ${target}`);
