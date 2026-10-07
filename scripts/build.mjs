import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { build } from 'esbuild';
await rm('dist', { recursive: true, force: true });
await cp('www', 'dist', { recursive: true });
await mkdir('dist/vendor', { recursive: true });
await cp('node_modules/xlsx/dist/xlsx.full.min.js', 'dist/vendor/xlsx.full.min.js');
await cp('node_modules/jspdf/dist/jspdf.umd.min.js', 'dist/vendor/jspdf.umd.min.js');
await build({ entryPoints: ['native/bridge.js'], bundle: true, outfile: 'dist/native.js', format: 'iife', target: 'safari15', minify: true });
let html = await readFile('dist/index.html', 'utf8');
html = html.replace('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js', './vendor/xlsx.full.min.js')
  .replace('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js', './vendor/jspdf.umd.min.js')
  .replace('<script src="./app.js">', '<script src="./native.js"></script>\n  <script src="./app.js">');
await writeFile('dist/index.html', html);
await mkdir('dist/licenses', { recursive: true });
await cp('node_modules/xlsx/LICENSE', 'dist/licenses/xlsx.txt');
await cp('node_modules/jspdf/LICENSE', 'dist/licenses/jspdf.txt');
console.log('Built offline assets and native export bridge.');
