/**
 * Cinco capas no padrão do guia: cor chapada, areia, tinta e marsala em pouca
 * área, o símbolo real de lib/simbolo.ts e muito ar. Sem degradê.
 *
 *   node scripts/gerar-capas-marca.mjs
 *
 * Saem em public/marca/opcao-a.png a opcao-e.png, 2400 por 1350. O que importa
 * fica entre y 300 e 1050, que é o corte de 16 por 5 do monitor.
 */
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const AREIA = "#f6f5f3", TINTA = "#1b1b1b", MARSALA = "#8f4451", OURO = "#b08d3a", APOIO = "#68686d";

const archivo = readFileSync("scripts/fontes-marca/archivo-700.woff2").toString("base64");
const plex = readFileSync("scripts/fontes-marca/ibm-plex-sans.woff2").toString("base64");
const fonteSrc = readFileSync("lib/simbolo.ts", "utf8");
const caminho = fonteSrc.match(/SIMBOLO_CAMINHO =([\s\S]*?);/)[1]
  .match(/"([^"]*)"/g).map((t) => t.slice(1, -1)).join("");

/** Símbolo com o pé em (x, y) e a escala s. x é a borda esquerda da folha. */
const simbolo = (x, y, s, cor, vao) =>
  `<g transform="translate(${x - 4 * s} ${y - 21 * s}) scale(${s})">` +
  (vao ? `<path d="M12 21 V3.1 a7.9 7.9 0 0 1 7.9 7.9 V21 z" fill="${vao}"/>` : "") +
  `<path d="${caminho}" fill="${cor}" fill-rule="evenodd"/></g>`;

const base = (bg, corpo) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:A;font-weight:700;src:url(data:font/woff2;base64,${archivo})}
@font-face{font-family:P;src:url(data:font/woff2;base64,${plex})}
*{margin:0}body{width:2400px;height:1350px;background:${bg};position:relative;overflow:hidden}
svg{position:absolute;inset:0}
.t{position:absolute;white-space:nowrap}
.nome{font:700 var(--f,64px)/1 A;letter-spacing:calc(var(--f,64px) * -.04)}
</style>${corpo}`;

const nome = (x, y, f, tinta, destaque) =>
  `<div class="t nome" style="left:${x}px;top:${y}px;--f:${f}px;color:${tinta}">entra<span style="color:${destaque}">is</span></div>`;

const opcoes = {
  // A. O símbolo em escala de parede, cortado pelo pé da imagem. O gesto bold.
  a: base(AREIA, `<svg viewBox="0 0 2400 1350">${simbolo(1400, 1440, 52, TINTA, MARSALA)}</svg>` +
    nome(200, 560, 170, TINTA, MARSALA) +
    `<div class="t" style="left:206px;top:790px;font:400 40px/1.3 P;color:${APOIO}">A porta de entrada do seu trabalho.</div>`),

  // B. A marca em negativo: marsala chapada, folha clara, vão em tinta.
  b: base(MARSALA, `<svg viewBox="0 0 2400 1350">${simbolo(520, 1010, 38, AREIA, TINTA)}</svg>` +
    nome(1180, 560, 210, AREIA, AREIA)),

  // C. Tinta chapada, folha areia, vão marsala, e a plaquinha de latão da
  // página pública: fio de ouro curto e legenda em caixa alta espaçada.
  c: base(TINTA, `<svg viewBox="0 0 2400 1350">${simbolo(520, 1010, 38, AREIA, MARSALA)}</svg>` +
    `<div style="position:absolute;left:1180px;top:520px;width:90px;height:3px;background:${OURO}"></div>` +
    `<div class="t" style="left:1180px;top:560px;font:600 30px/1 P;letter-spacing:.16em;color:#9b9b9f">PÁGINA PARA QUEM TRABALHA POR CONTA PRÓPRIA</div>` +
    nome(1180, 640, 210, AREIA, "#c4707f")),

  // D. Editorial: frase grande ao lado de um símbolo pequeno, e só uma palavra
  // em marsala.
  d: base(AREIA, `<svg viewBox="0 0 2400 1350">${simbolo(240, 1010, 22, TINTA, MARSALA)}</svg>` +
    `<div class="t" style="left:760px;top:420px;font:700 150px/1.05 A;letter-spacing:-6px;color:${TINTA}">A <span style="color:${MARSALA}">porta</span> de<br>entrada do<br>seu trabalho.</div>` +
    nome(760, 960, 56, TINTA, MARSALA)),

  // E. Padrão: o símbolo repetido em areia mais escura, uma só porta em marsala.
  e: (() => {
    let g = "";
    const passo = 330, s = 12;
    for (let c = 0; c < 8; c++) for (let l = 0; l < 4; l++) {
      const x = 120 + c * passo, y = 360 + l * 330;
      const acesa = c === 4 && l === 1;
      g += simbolo(x, y, s, acesa ? TINTA : "#e4e2de", acesa ? MARSALA : null);
    }
    return base(AREIA, `<svg viewBox="0 0 2400 1350">${g}</svg>` +
      `<div style="position:absolute;left:0;right:0;top:1000px;height:350px;background:${AREIA}"></div>` +
      nome(200, 1090, 64, TINTA, MARSALA));
  })(),
};

mkdirSync("public/marca", { recursive: true });
const nav = await chromium.launch();
for (const [k, html] of Object.entries(opcoes)) {
  const pg = await nav.newPage({ viewport: { width: 2400, height: 1350 } });
  await pg.setContent(html);
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: `public/marca/opcao-${k}.png` });
  console.log(k);
}
await nav.close();
