import { test } from "node:test";
import assert from "node:assert/strict";
import { DataDaVenda } from "../src/module/DataDaVenda";
import { MesReferencia } from "../src/module/MesReferencia";
import { RelogioDaLoja } from "../src/module/RelogioDaLoja";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";

test("DataDaVenda aceita só datas reais no formato AAAA-MM-DD", () => {
  assert.equal(DataDaVenda.de("2026-02-28").toString(), "2026-02-28");
  assert.equal(DataDaVenda.de("2028-02-29").toString(), "2028-02-29"); // bissexto
  for (const invalida of ["2026-02-29", "2026-13-01", "29/11/2026", "", undefined]) {
    assert.throws(() => DataDaVenda.de(invalida), ErroDeValidacao, String(invalida));
  }
});

test("DataDaVenda sabe o mês a que pertence", () => {
  assert.equal(DataDaVenda.de("2026-11-29").getMes().toString(), "2026-11");
});

test("MesReferencia lista os dias e sabe o mês anterior", () => {
  const fevereiro = MesReferencia.de("2026-02");
  assert.equal(fevereiro.quantidadeDeDias(), 28);
  assert.equal(fevereiro.primeiroDia(), "2026-02-01");
  assert.equal(fevereiro.ultimoDia(), "2026-02-28");
  assert.equal(fevereiro.dias().length, 28);
  assert.equal(MesReferencia.de("2026-01").anterior().toString(), "2025-12");
});

test("MesReferencia recusa formato errado", () => {
  for (const invalido of ["2026-13", "2026-1", "11/2026", ""]) {
    assert.throws(() => MesReferencia.de(invalido), ErroDeValidacao, invalido);
  }
});

test("RelogioDaLoja usa o fuso da loja, não o do servidor", () => {
  // 02:00 UTC do dia 30 ainda é dia 29 em Brasília (23:00).
  assert.equal(RelogioDaLoja.hoje(new Date("2026-11-30T02:00:00Z")), "2026-11-29");
  assert.equal(RelogioDaLoja.hoje(new Date("2026-11-30T03:00:00Z")), "2026-11-30");
});
