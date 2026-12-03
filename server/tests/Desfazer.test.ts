import { test } from "node:test";
import assert from "node:assert/strict";
import { JanelaDeDesfazer } from "../src/module/JanelaDeDesfazer";

const AGORA = Date.parse("2026-12-02T12:00:00Z");

test("desfaz com o código certo dentro do prazo, e só uma vez", () => {
  const janela = new JanelaDeDesfazer();
  const { codigo, ate } = janela.abrir(7, AGORA);
  assert.equal(ate, "2026-12-02T12:02:00.000Z");
  assert.equal(janela.consumir(7, codigo, AGORA + 60_000), true);
  assert.equal(janela.consumir(7, codigo, AGORA + 61_000), false); // uso único
});

test("recusa código errado, de outra venda, ausente ou fora do prazo", () => {
  const janela = new JanelaDeDesfazer();
  const { codigo } = janela.abrir(7, AGORA);
  const outra = janela.abrir(8, AGORA);
  assert.equal(janela.consumir(7, "codigo-errado", AGORA), false);
  assert.equal(janela.consumir(7, outra.codigo, AGORA), false);
  assert.equal(janela.consumir(7, undefined, AGORA), false);
  assert.equal(janela.consumir(7, codigo, AGORA + JanelaDeDesfazer.DURACAO_MS + 1), false);
});

test("depois que o master corrige ou apaga, o balcão não desfaz mais", () => {
  const janela = new JanelaDeDesfazer();
  const { codigo } = janela.abrir(7, AGORA);
  janela.fechar(7);
  assert.equal(janela.consumir(7, codigo, AGORA), false);
});
