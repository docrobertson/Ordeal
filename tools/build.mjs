// node tools/build.mjs  -> writes the single self-contained index.html. Art is re-baked only when its source changes.
import fs from 'node:fs'; import crypto from 'node:crypto'; import { bake } from './bake.mjs';
const at = p => new URL('../' + p, import.meta.url), read = p => fs.readFileSync(at(p), 'utf8');
const key = crypto.createHash('sha1').update(read('tools/sdf.mjs') + read('tools/models.mjs') + read('tools/bake.mjs')).digest('hex'); let sheet;
try { sheet = JSON.parse(read('src/sheet.json')); } catch { }
if (!sheet || sheet.key !== key) { console.log('baking sprites…'); const b = await bake(); sheet = { key, w: b.w, h: b.h, y0: b.y0, map: b.map, png: 'data:image/png;base64,' + b.png.toString('base64') }; fs.writeFileSync(at('src/sheet.json'), JSON.stringify(sheet)); }
const { key: _, ...s } = sheet, js = fs.readdirSync(at('src')).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => read('src/' + f)).join('\n');
const html = read('src/index.html').replace('/*FONT*/', () => read('src/font.b64')).replace('/*SCRIPT*/', () => `const SHEET = ${JSON.stringify(s)};\n${js}`);
fs.writeFileSync(at('index.html'), html); console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
