import { test } from "node:test";
import assert from "node:assert/strict";
import { buscarMiniatura, enderecoInterno, lerMarcas } from "./miniatura.ts";

test("endereço de rede interna é recusado", () => {
  for (const ip of [
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "192.168.0.10",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "::1",
    "fd00::1",
    "fe80::1",
    "::ffff:127.0.0.1",
  ]) {
    assert.equal(enderecoInterno(ip), true, ip);
  }
});

test("endereço público passa", () => {
  for (const ip of ["8.8.8.8", "140.82.112.3", "2606:4700::6810:84e5"]) {
    assert.equal(enderecoInterno(ip), false, ip);
  }
});

test("as marcas Open Graph viram título, imagem e site", () => {
  const html = `<html><head>
    <meta content="Bolo de cenoura &amp; chocolate" property="og:title">
    <meta property="og:image" content="/fotos/bolo.jpg">
    <meta property="og:site_name" content="Doceria da Ana">
    <title>outro</title></head></html>`;
  assert.deepEqual(lerMarcas(html, "https://doceria.com.br/bolo"), {
    titulo: "Bolo de cenoura & chocolate",
    imagem: "https://doceria.com.br/fotos/bolo.jpg",
    site: "Doceria da Ana",
  });
});

test("sem Open Graph, vale o title e o domínio; imagem http fica de fora", () => {
  const html = `<title> Agenda   da Camila </title><meta name="twitter:image" content="http://x.com/a.png">`;
  assert.deepEqual(lerMarcas(html, "https://www.agenda.com.br/"), {
    titulo: "Agenda da Camila",
    imagem: null,
    site: "agenda.com.br",
  });
});

test("link que o portão recusa nem chega a ser buscado", async () => {
  assert.equal(await buscarMiniatura("http://127.0.0.1/admin"), null);
  assert.equal(await buscarMiniatura("javascript:alert(1)"), null);
  assert.equal(await buscarMiniatura("localhost"), null);
});
