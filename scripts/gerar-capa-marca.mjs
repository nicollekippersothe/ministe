/**
 * Desenha a capa da própria marca: o arco entreaberto em tamanho de parede.
 *
 *   node scripts/gerar-capa-marca.mjs
 *
 * Sai em public/marca/capa.png, 2400 por 1350 (16 por 9). A faixa do monitor
 * corta para 16 por 5 pelo centro, então tudo que importa fica entre y 300 e
 * y 1050. O símbolo vem de lib/simbolo.ts, o mesmo do favicon.
 */
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const NOME = "entrais";
const FRASE = "A porta de entrada do seu trabalho.";
const DOMINIO = "entrais.app";

const fonte = readFileSync("scripts/fontes-marca/archivo-700.woff2").toString("base64");
const fonteTexto = readFileSync("scripts/fontes-marca/ibm-plex-sans.woff2").toString("base64");
const fonteSrc = readFileSync("lib/simbolo.ts", "utf8");
const caminho = fonteSrc.match(/SIMBOLO_CAMINHO =([\s\S]*?);/)[1]
  .match(/"([^"]*)"/g).map((s) => s.slice(1, -1)).join("");

const ESCALA = 38.9; // 18 unidades de altura viram 700px
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${fonte})}
@font-face{font-family:P;src:url(data:font/woff2;base64,${fonteTexto})}
*{margin:0}body{width:2400px;height:1350px;background:#f6f5f3;position:relative;overflow:hidden}
.simbolo{position:absolute;left:${800 - 12 * ESCALA}px;top:${325 - 3 * ESCALA}px;width:${24 * ESCALA}px;height:${24 * ESCALA}px}
.fio{position:absolute;left:0;right:0;top:1025px;height:3px;background:#b08d3a}
.nome{position:absolute;left:1250px;top:520px;font:700 190px/1 A;letter-spacing:-8px;color:#1b1b1b}
.nome b{color:#8f4451}
.frase{position:absolute;left:1256px;top:745px;font:400 52px/1.3 P;color:#68686d}
.dom{position:absolute;left:1256px;top:880px;font:400 38px/1 P;color:#8f4451}
</style>
<svg class="simbolo" viewBox="0 0 24 24">
  <path d="M4.1 21 V11 a7.9 7.9 0 0 1 15.8 0 V21 z" fill="#8f4451"/>
  <path d="${caminho}" fill="#1b1b1b" fill-rule="evenodd"/>
</svg>
<div class="fio"></div>
<div class="nome">${NOME.slice(0, -2)}<b>${NOME.slice(-2)}</b></div>
<div class="frase">${FRASE}</div>
<div class="dom">${DOMINIO}</div>`;

mkdirSync("public/marca", { recursive: true });
const nav = await chromium.launch();
const pg = await nav.newPage({ viewport: { width: 2400, height: 1350 } });
await pg.setContent(html);
await pg.evaluate(() => document.fonts.ready);
await pg.screenshot({ path: "public/marca/capa.png" });
await nav.close();
console.log("public/marca/capa.png");
