import assert from "node:assert/strict";
import { test } from "node:test";
import {
  contraste,
  estiloDoVisual,
  lerVisual,
  letraSobre,
  normalizarCor,
  problemasDeCor,
  VISUAL_PADRAO,
  visualEfetivo,
} from "./visual.ts";

test("normalizarCor aceita curto e longo e recusa o resto", () => {
  assert.equal(normalizarCor("#ABC"), "#aabbcc");
  assert.equal(normalizarCor(" #1B1B1B "), "#1b1b1b");
  assert.equal(normalizarCor("red"), null);
  assert.equal(normalizarCor("#12345"), null);
  assert.equal(normalizarCor("url(javascript:1)"), null);
  assert.equal(normalizarCor(5), null);
});

test("contraste: preto no branco é 21, igual no igual é 1", () => {
  assert.equal(Math.round(contraste("#000000", "#ffffff")), 21);
  assert.equal(contraste("#777777", "#777777"), 1);
});

test("lerVisual cai no padrão com lixo", () => {
  assert.deepEqual(lerVisual(null), VISUAL_PADRAO);
  const v = lerVisual({ topo: "voador", botoes: "x", cores: { fundo: "#FFF", texto: "azul" } });
  assert.equal(v.topo, "capa");
  assert.equal(v.cores.fundo, "#ffffff");
  assert.equal(v.cores.texto, null);
});

test("visualEfetivo: gratuito mantém topo e botões, e ignora as cores", () => {
  const v = lerVisual({ topo: "arco", botoes: "reto", cores: { fundo: "#ff0000" } });
  const g = visualEfetivo(v, "gratuito", "areia");
  assert.equal(g.topo, "arco");
  assert.equal(g.botoes, "reto");
  assert.deepEqual(g.cores, VISUAL_PADRAO.cores);
  assert.equal(visualEfetivo(v, "pago", "areia").cores.fundo, "#ff0000");
});

test("texto claro sobre cartão claro é reprovado e sai", () => {
  const v = lerVisual({ cores: { texto: "#eeeeee" } });
  assert.deepEqual(problemasDeCor(v.cores, "areia"), ["texto"]);
  assert.equal(visualEfetivo(v, "pago", "areia").cores.texto, null);
});

test("cartão escuro sem texto próprio derruba o cartão, não a página", () => {
  const v = lerVisual({ cores: { cartao: "#111111" } });
  assert.equal(visualEfetivo(v, "pago", "areia").cores.cartao, null);
  const bom = lerVisual({ cores: { cartao: "#111111", texto: "#ffffff", destaque: "#ffd166" } });
  assert.equal(visualEfetivo(bom, "pago", "areia").cores.cartao, "#111111");
});

test("estiloDoVisual só emite o que foi escolhido", () => {
  assert.deepEqual(estiloDoVisual(VISUAL_PADRAO), {});
  const e = estiloDoVisual(lerVisual({ cores: { fundo: "#fafafa", links: "#0a58ca" } }));
  assert.equal(e["--c-fundo"], "#fafafa");
  assert.equal(e["--c-link"], "#0a58ca");
  assert.equal(e["--c-texto"], undefined);
});

test("cor do botão: letra automática lê bem, e letra fraca é reprovada", () => {
  assert.equal(letraSobre("#ffffff"), "#161616");
  assert.equal(letraSobre("#1f2a44"), "#ffffff");
  const e = estiloDoVisual(lerVisual({ cores: { botao: "#1f2a44" } }));
  assert.equal(e["--c-botao"], "#1f2a44");
  assert.equal(e["--c-botao-texto"], "#ffffff");
  const fraca = lerVisual({ cores: { botao: "#ffffff", botaoTexto: "#eeeeee" } });
  assert.deepEqual(problemasDeCor(fraca.cores, "areia"), ["botaoTexto"]);
  assert.equal(visualEfetivo(fraca, "pago", "areia").cores.botaoTexto, null);
});
