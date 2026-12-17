import fs from 'fs';
import path from 'path';

const files = [
  'node_modules/html2canvas/dist/html2canvas.js',
  'node_modules/html2canvas/dist/html2canvas.esm.js',
  'node_modules/html2canvas/dist/html2canvas.min.js',
  'node_modules/.vite/deps/html2canvas.js'
];

const replacement = `if (typeof colorFunction === "undefined") { return (typeof pack === "function" ? pack(15, 23, 42, 1) : 0x0f172aff); }`;
const regex = /if\s*\(\s*typeof\s+colorFunction\s*===\s*["']undefined["']\s*\)\s*(?:{\s*)?throw\s+new\s+Error\s*\(\s*["']Attempting to parse an unsupported color function[^)]+\)\s*;?(?:\s*})?/g;

for (const file of files) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    if (regex.test(content)) {
      content = content.replace(regex, replacement);
      fs.writeFileSync(file, content, 'utf8');
      console.log('Patched html2canvas in:', file);
    }
  }
}
