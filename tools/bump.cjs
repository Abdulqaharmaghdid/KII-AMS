/* bump all ?v=srv-N asset stamps in the HTML pages so browsers fetch fresh js/css.
   Run before pushing: npm run bump */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const pages = fs.readdirSync(ROOT).filter(f => f.endsWith(".html"));
let max = 0;
for (const f of pages) for (const m of fs.readFileSync(path.join(ROOT, f), "utf8").matchAll(/\?v=srv-(\d+)/g)) max = Math.max(max, +m[1]);
const next = "srv-" + (max + 1);
let changed = 0;
for (const f of pages) {
  const p = path.join(ROOT, f), s = fs.readFileSync(p, "utf8"), out = s.replace(/\?v=srv-\d+/g, "?v=" + next);
  if (out !== s) { fs.writeFileSync(p, out); changed++; console.log(`  ${f}: ?v=${next}`); }
}
console.log(`  Bumped ${changed} page(s) to ?v=${next} (previous max srv-${max}).`);
