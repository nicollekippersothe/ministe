/**
 * Capa conceitual da marca: a porta entreaberta e a luz que sai dela.
 *
 *   node scripts/gerar-capa-conceito.mjs
 *
 * Sai em public/marca/capa-conceito.png, 2400 por 1350. A faixa de 16 por 5 do
 * monitor corta pelo centro (y 300 a 1050), e a porta e a luz no chão cabem ali.
 */
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const fonte = readFileSync("scripts/fontes-marca/archivo-700.woff2").toString("base64");
const fonteTexto = readFileSync("scripts/fontes-marca/ibm-plex-sans.woff2").toString("base64");

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${fonte})}
@font-face{font-family:P;src:url(data:font/woff2;base64,${fonteTexto})}
*{margin:0}body{width:2400px;height:1350px;background:#f6f5f3;position:relative;overflow:hidden}
svg{position:absolute;inset:0}
.nome{position:absolute;left:200px;top:370px;font:700 64px/1 A;letter-spacing:-2.5px;color:#1b1b1b}
.nome b{color:#8f4451}
.frase{position:absolute;right:200px;top:380px;text-align:right;font:400 34px/1.35 P;color:#68686d}
</style>
<svg viewBox="0 0 2400 1350">
  <defs>
    <linearGradient id="luz" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8f4451"/><stop offset=".55" stop-color="#d9a36a"/><stop offset="1" stop-color="#f3dba6"/>
    </linearGradient>
    <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e7c27e" stop-opacity=".85"/><stop offset="1" stop-color="#e7c27e" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="vao"><path d="M1036 900 V530 a164 164 0 0 1 328 0 V900 z"/></clipPath>
  </defs>
  <polygon points="1036,900 1364,900 1780,1350 620,1350" fill="url(#chao)"/>
  <rect x="0" y="900" width="2400" height="3" fill="#b08d3a" opacity=".0"/>
  <path d="M1000 900 V530 a200 200 0 0 1 400 0 V900 z" fill="#1b1b1b"/>
  <path d="M1036 900 V530 a164 164 0 0 1 328 0 V900 z" fill="url(#luz)"/>
  <g clip-path="url(#vao)">
    <polygon points="1364,470 1364,900 1236,960 1236,430" fill="#262626"/>
  </g>
  <polygon points="1364,470 1364,900 1236,960 1236,430" fill="none"/>
  <circle cx="1262" cy="705" r="9" fill="#8f4451"/>
</svg>
<div class="nome">entra<b>is</b></div>
<div class="frase">A porta de entrada<br>do seu trabalho.</div>`;

mkdirSync("public/marca", { recursive: true });
const nav = await chromium.launch();
const pg = await nav.newPage({ viewport: { width: 2400, height: 1350 } });
await pg.setContent(html);
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: "public/marca/capa-conceito.png" });
await nav.close();
console.log("public/marca/capa-conceito.png");
