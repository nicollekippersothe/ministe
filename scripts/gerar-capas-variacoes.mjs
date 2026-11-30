/**
 * Seis variações da capa conceitual: noite, porta em escala de parede, fileira e porta única, escuro e marsala.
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

// 3. Fileira: cada negócio tem a sua porta, e uma está acesa. As portas são o
// próprio símbolo da marca (lib/simbolo.ts), em escalas diferentes.
const simbolo = readFileSync("lib/simbolo.ts", "utf8");
const caminho = simbolo.match(/SIMBOLO_CAMINHO =([\s\S]*?);/)[1]
  .match(/"([^"]*)"/g).map((t) => t.slice(1, -1)).join("");
const CHAO = 900;
// posição do pé do símbolo (x 4 a 20, y 21) e escala
const porta = (x, s, cor, luz) =>
  `<g transform="translate(${x - 4 * s} ${CHAO - 21 * s}) scale(${s})">` +
  (luz ? `<path d="M12 21 V3.1 a7.9 7.9 0 0 1 7.9 7.9 V21 z" fill="url(#luz)"/>` : "") +
  `<path d="${caminho}" fill="${cor}" fill-rule="evenodd"/></g>`;
const S_LUZ = 33;
const X_LUZ = 1300;
const fileira = `<style>${css("#f6f5f3", "#1b1b1b", "#8f4451")}</style>
<svg viewBox="0 0 2400 1350">${defs("#8f4451", "#d9a36a", "#f3dba6")}
  <polygon points="${X_LUZ},${CHAO} ${X_LUZ + 16 * S_LUZ},${CHAO} ${X_LUZ + 16 * S_LUZ + 380},1350 ${X_LUZ - 380},1350" fill="url(#chao)"/>
  <rect x="0" y="${CHAO}" width="2400" height="3" fill="#b08d3a"/>
  ${porta(150, 12, "#1b1b1b")}${porta(400, 17, "#1b1b1b")}${porta(760, 24, "#1b1b1b")}
  ${porta(X_LUZ, S_LUZ, "#1b1b1b", true)}
  ${porta(1990, 18, "#1b1b1b")}
</svg>${nome("left:200px;top:965px")}`;

// 4. Porta: uma só, o símbolo aceso no meio da capa.
const X_UNICA = 1200 - 8 * S_LUZ;
const unica = `<style>${css("#f6f5f3", "#1b1b1b", "#8f4451")}</style>
<svg viewBox="0 0 2400 1350">${defs("#8f4451", "#d9a36a", "#f3dba6")}
  <polygon points="${X_UNICA},${CHAO} ${X_UNICA + 16 * S_LUZ},${CHAO} ${X_UNICA + 16 * S_LUZ + 380},1350 ${X_UNICA - 380},1350" fill="url(#chao)"/>
  <rect x="0" y="${CHAO}" width="2400" height="3" fill="#b08d3a"/>
  ${porta(X_UNICA, S_LUZ, "#1b1b1b", true)}
</svg>${nome("left:200px;top:965px")}`;

// 5. Escuro: porta branca no fundo preto, com a luz no vão.
const X_ESC = 780 - 8 * S_LUZ;
const escuro = `<style>${css("#0d0c0b", "#f5f1e8", "#d98a99")}</style>
<svg viewBox="0 0 2400 1350">${defs("#8f4451", "#e0a15f", "#f7e0a8")}
  <filter id="suave" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
  <polygon filter="url(#suave)" points="${X_ESC + 8 * S_LUZ},${CHAO} ${X_ESC + 13.2 * S_LUZ},${CHAO} ${X_ESC + 13.2 * S_LUZ + 420},1350 ${X_ESC + 8 * S_LUZ - 300},1350" fill="url(#chao)"/>
  ${porta(X_ESC, S_LUZ, "#f5f1e8", true)}
</svg>${nome("left:1500px;top:850px")}`;

// 6. Marsala: a sala toda de uma cor só, a porta preta e a luz só dentro do vão,
// escorrendo para fora pelo chão. Sem halo, sem fio, sem tom de chão. O feixe
// não tem desfoque: a borda é reta, nasce na largura do vão e só se apaga
// pela transparência, para não sobrar rebarba ao lado da porta.
const X_MAR = 1200 - 8 * S_LUZ;
const VAO_L = X_MAR + 8 * S_LUZ;
const VAO_R = X_MAR + 13.2 * S_LUZ;
const marsala = `<style>${css("#6f2f3b", "#ffffff", "#1b1b1b")}</style>
<svg viewBox="0 0 2400 1350">
  <defs>
    <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d9a0" stop-opacity=".8"/><stop offset="1" stop-color="#f3d9a0" stop-opacity="0"/></linearGradient>
    <linearGradient id="sombra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f4451" stop-opacity=".7"/><stop offset=".4" stop-color="#8f4451" stop-opacity="0"/></linearGradient>
    <clipPath id="abaixo"><rect x="0" y="${CHAO}" width="2400" height="450"/></clipPath>
  </defs>
  <polygon clip-path="url(#abaixo)" points="${VAO_L},${CHAO} ${VAO_R},${CHAO} ${VAO_R + 380},1350 ${VAO_L - 260},1350" fill="url(#chao)"/>
  <g transform="translate(${X_MAR - 4 * S_LUZ} ${CHAO - 21 * S_LUZ}) scale(${S_LUZ})">
    <path d="M12 21 V3.1 a7.9 7.9 0 0 1 7.9 7.9 V21 z" fill="#f3d9a0"/>
    <path d="M12 21 V3.1 a7.9 7.9 0 0 1 7.9 7.9 V21 z" fill="url(#sombra)"/>
    <path d="${caminho}" fill="#1b1b1b" fill-rule="evenodd"/>
  </g>
</svg>${nome("left:200px;top:965px")}`;

mkdirSync("public/marca", { recursive: true });
const nav = await chromium.launch();
for (const [arquivo, html] of [["capa-noite", noite], ["capa-parede", parede], ["capa-fileira", fileira], ["capa-porta", unica], ["capa-escuro", escuro], ["capa-marsala", marsala]]) {
  const pg = await nav.newPage({ viewport: { width: 2400, height: 1350 } });
  await pg.setContent(`<!doctype html><meta charset="utf-8">${html}`);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `public/marca/${arquivo}.png` });
  console.log(arquivo);
}
await nav.close();
