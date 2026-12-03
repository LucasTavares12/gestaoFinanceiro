import { test } from "node:test";
import assert from "node:assert/strict";
import { AutenticacaoService } from "../src/services/AutenticacaoService";

test("sem TOKEN_SEGREDO gera um segredo aleatório longo", () => {
  const avisos = console.warn;
  console.warn = () => {};
  try {
    const a = AutenticacaoService.lerSegredo(undefined);
    const b = AutenticacaoService.lerSegredo("  ");
    assert.equal(a.length, 64);
    assert.notEqual(a, b);
  } finally {
    console.warn = avisos;
  }
});

test("segredo forte é usado como veio", () => {
  const forte = "a".repeat(40);
  assert.equal(AutenticacaoService.lerSegredo(forte), forte);
});

test("em produção, segredo de exemplo ou curto impede o servidor de subir", () => {
  const ambiente = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    assert.throws(() => AutenticacaoService.lerSegredo("segredo-de-desenvolvimento"));
    assert.throws(() => AutenticacaoService.lerSegredo("curto"));
  } finally {
    process.env.NODE_ENV = ambiente;
  }
});
