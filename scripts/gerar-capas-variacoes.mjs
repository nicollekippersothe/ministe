/**
 * Três variações da capa conceitual: noite, porta em escala de parede e fileira.
 *
 *   node scripts/gerar-capas-variacoes.mjs
 *
 * Saem em public/marca/capa-noite.png, capa-parede.png e capa-fileira.png,
 * 2400 por 1350. Tudo que importa fica entre y 300 e 1050, que é o corte de
 * 16 por 5 do monitor.
 */
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const fonte = readFileSync("scripts/fontes-marca/archivo-700.woff2").toString("base64");
const css = (bg, tinta, marsala) => `
@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${fonte})}
*{margin:0}body{width:2400px;height:1350px;background:${bg};position:relative;overflow:hidden}
svg{position:absolute;inset:0}
.nome{position:absolute;font:700 64px/1 A;letter-spacing:-2.5px;color:${tinta}}
.nome b{color:${marsala}}`;
const defs = (topo, meio, base) => `<defs>
  <linearGradient id="luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${topo}"/><stop offset=".55" stop-color="${meio}"/><stop offset="1" stop-color="${base}"/></linearGradient>
  <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${base}" stop-opacity=".85"/><stop offset="1" stop-color="${base}" stop-opacity="0"/></linearGradient>
</defs>`;
const nome = (pos) => `<div class="nome" style="${pos}">entra<b>is</b></div>`;

// 1. Noite: o tema escuro da marca, a luz vira o único brilho da tela.
const noite = `<style>${css("#14120f", "#f5f1e8", "#d98a99")}</style>
<svg viewBox="0 0 2400 1350">${defs("#8f4451", "#e0a15f", "#f7e0a8")}
  <polygon points="1036,900 1364,900 1840,1350 560,1350" fill="url(#chao)"/>
  <path d="M1000 900 V530 a200 200 0 0 1 400 0 V900 z" fill="#2a2621"/>
  <path d="M1036 900 V530 a164 164 0 0 1 328 0 V900 z" fill="url(#luz)"/>
  <polygon points="1364,470 1364,900 1236,960 1236,430" fill="#14120f"/>
  <circle cx="1262" cy="705" r="9" fill="#d98a99"/>
</svg>${nome("left:200px;top:370px")}`;

// 2. Parede: a porta é a imagem inteira, a luz enche o vão.
const parede = `<style>${css("#f6f5f3", "#1b1b1b", "#8f4451")}</style>
<svg viewBox="0 0 2400 1350">${defs("#8f4451", "#d9a36a", "#f3dba6")}
  <path d="M700 1400 V700 a500 500 0 0 1 1000 0 V1400 z" fill="#1b1b1b"/>
  <path d="M770 1400 V700 a430 430 0 0 1 860 0 V1400 z" fill="url(#luz)"/>
  <clipPath id="vao"><path d="M770 1400 V700 a430 430 0 0 1 860 0 V1400 z"/></clipPath>
  <polygon clip-path="url(#vao)" points="1630,520 1630,1400 1330,1400 1330,330" fill="#262626"/>
  <circle cx="1390" cy="900" r="16" fill="#8f4451"/>
</svg>${nome("left:200px;top:640px")}`;

// 3. Fileira: cada negócio tem a sua porta, e uma está aberta.
const portas = [[250, 200, 330], [520, 260, 440], [840, 300, 520]];
const fechadas = [[1830, 240, 420], [2100, 200, 330]]
  .concat(portas)
  .map(([x, l, a]) => `<path d="M${x} 900 V${900 - a + l / 2} a${l / 2} ${l / 2} 0 0 1 ${l} 0 V900" fill="none" stroke="#1b1b1b" stroke-width="5"/>`)
  .join("");
const fileira = `<style>${css("#f6f5f3", "#1b1b1b", "#8f4451")}</style>
<svg viewBox="0 0 2400 1350">${defs("#8f4451", "#d9a36a", "#f3dba6")}
  <polygon points="1336,900 1684,900 2060,1350 960,1350" fill="url(#chao)"/>
  ${fechadas}
  <rect x="0" y="900" width="2400" height="3" fill="#b08d3a"/>
  <path d="M1300 900 V400 a210 210 0 0 1 420 0 V900 z" fill="#1b1b1b"/>
  <path d="M1336 900 V400 a174 174 0 0 1 348 0 V900 z" fill="url(#luz)"/>
  <polygon points="1684,360 1684,900 1550,960 1550,330" fill="#262626"/>
  <circle cx="1576" cy="660" r="9" fill="#8f4451"/>
</svg>${nome("left:200px;top:965px")}`;

mkdirSync("public/marca", { recursive: true });
const nav = await chromium.launch();
for (const [arquivo, html] of [["capa-noite", noite], ["capa-parede", parede], ["capa-fileira", fileira]]) {
  const pg = await nav.newPage({ viewport: { width: 2400, height: 1350 } });
  await pg.setContent(`<!doctype html><meta charset="utf-8">${html}`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `public/marca/${arquivo}.png` });
  console.log(arquivo);
}
await nav.close();
