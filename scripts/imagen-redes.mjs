// Genera la imagen por defecto para compartir en redes: public/imagen-redes.png (1200×630).
// Logo y nombre sobre fondo negro, con la franja multicolor. Usa el Chrome instalado.
//
//   node scripts/imagen-redes.mjs
//
// Solo hace falta volver a correrlo si cambian el logo, el nombre o los colores.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const CHROMES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].filter(Boolean);
const chrome = CHROMES.find((c) => existsSync(c));
if (!chrome) {
  console.error('No encontré Chrome. Define CHROME_PATH con la ruta del ejecutable.');
  process.exit(1);
}

const fuente = (ruta) => pathToFileURL(join(raiz, 'node_modules', ruta)).href;
const logo = `data:image/jpeg;base64,${readFileSync(join(raiz, 'src/assets/logo.jpeg')).toString('base64')}`;
const COLORES = ['#6B1E92', '#0A75C2', '#FFB627', '#FF5A36', '#12A150', '#C2185B', '#13A3A0'];

const html = `<!doctype html>
<html lang="es-MX"><head><meta charset="utf-8">
<style>
  @font-face { font-family: 'Bricolage Grotesque'; font-weight: 800; src: url('${fuente('@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff2')}'); }
  @font-face { font-family: 'Atkinson Hyperlegible'; font-weight: 700; src: url('${fuente('@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2')}'); }
  html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #141013; }
  .lienzo { position: relative; width: 1200px; height: 630px; display: flex; align-items: center; gap: 56px; padding: 0 96px 28px; box-sizing: border-box; }
  img { width: 260px; height: 260px; border-radius: 50%; border: 8px solid #fff; box-shadow: 14px 14px 0 #13A3A0; }
  h1 { margin: 0; font: 800 108px/0.95 'Bricolage Grotesque'; letter-spacing: -0.02em; color: #fff; }
  p { margin: 20px 0 0; font: 700 30px/1.3 'Atkinson Hyperlegible'; color: #D8D0D9; max-width: 640px; }
  .franja { position: absolute; left: 0; right: 0; bottom: 0; height: 28px; display: flex; }
  .franja span { flex: 1; }
</style></head>
<body><div class="lienzo">
  <img src="${logo}" alt="">
  <div><h1>Afrocaracolas</h1><p>Colectiva antirracista y afrofeminista de mujeres afromexicanas</p></div>
  <div class="franja">${[...COLORES, ...COLORES].map((c) => `<span style="background:${c}"></span>`).join('')}</div>
</div></body></html>`;

const carpeta = mkdtempSync(join(tmpdir(), 'imagen-redes-'));
const pagina = join(carpeta, 'imagen.html');
writeFileSync(pagina, html);
const salida = join(raiz, 'public/imagen-redes.png');
execFileSync(chrome, [
  '--headless=new',
  '--hide-scrollbars',
  '--allow-file-access-from-files',
  '--virtual-time-budget=3000',
  '--window-size=1200,630',
  `--screenshot=${salida}`,
  pathToFileURL(pagina).href,
]);
rmSync(carpeta, { recursive: true, force: true });
console.log(`Listo: ${salida}`);
