#!/usr/bin/env node
// Convert TeX in topic pages to native MathML, in place.
//
//   npm install --no-save temml
//   node scripts/render_math.mjs topics/<slug>/index.html
//
// \( … \) becomes inline math and \[ … \] a scrollable display block. The TeX source
// survives in <annotation encoding="application/x-tex">, so published pages need no
// runtime library and a formula can be re-edited from its annotation.
import { readFile, writeFile } from 'node:fs/promises';
import temml from 'temml';

const SKIP = /(<(script|style|pre|code|math)\b[\s\S]*?<\/\2>)/gi;
const TEX = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
const unescape = text => text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function render(_, inline, display) {
  const tex = unescape(inline ?? display).trim();
  const markup = temml.renderToString(tex, { displayMode: display !== undefined, annotate: true, throwOnError: true });
  return display === undefined ? markup : `<div class="eq">${markup}</div>`;
}

const files = process.argv.slice(2);
if (!files.length) {
  console.error('usage: node scripts/render_math.mjs <page.html> …');
  process.exit(2);
}
for (const file of files) {
  const source = await readFile(file, 'utf8');
  let count = 0;
  // Splitting on two capture groups yields text, skipped element, tag name, text, …
  const output = source.split(SKIP).map((part, index) => {
    if (index % 3 === 1) return part;
    if (index % 3 === 2) return '';
    return part.replace(TEX, (...match) => { count++; return render(...match); });
  }).join('');
  if (count) await writeFile(file, output);
  console.log(`${file}: ${count} formulas rendered`);
}
