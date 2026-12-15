// Runs after every build: reports the site size and stops the build if a file is too big
// for the free host (Cloudflare: 25 MiB per file, 20,000 files).
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const MAX_FILE = 25 * 1024 * 1024;
const MAX_FILES = 20000;
const files = [];
const walk = (dir) => readdirSync(dir).forEach((f) => {
  const p = join(dir, f);
  statSync(p).isDirectory() ? walk(p) : files.push({ p, size: statSync(p).size });
});
walk('dist');

const mb = (b) => (b / 1024 / 1024).toFixed(1) + ' MB';
const total = files.reduce((s, f) => s + f.size, 0);
const big = files.filter((f) => f.size > MAX_FILE);
console.log(`\nSite: ${files.length} files, ${mb(total)} in total.`);
for (const f of [...files].sort((a, b) => b.size - a.size).slice(0, 3)) console.log(`  largest: ${mb(f.size)}  ${f.p}`);

if (big.length || files.length > MAX_FILES) {
  big.forEach((f) => console.error(`TOO BIG (${mb(f.size)} > 25 MB): ${f.p}\n  -> shrink it with: npm run video -- <file>, or put it on YouTube and use its link.`));
  if (files.length > MAX_FILES) console.error(`Too many files: ${files.length} > ${MAX_FILES}`);
  process.exit(1);
}
