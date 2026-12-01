import { test } from "node:test";
import assert from "node:assert/strict";
import { DataDaVenda } from "../src/module/DataDaVenda";
import { HistoricoDeVendas } from "../src/module/HistoricoDeVendas";
import { Venda } from "../src/module/Venda";

test("somarDias atravessa virada de mês e de ano", () => {
  assert.equal(DataDaVenda.de("2026-03-01").somarDias(-1).toString(), "2026-02-28");
  assert.equal(DataDaVenda.de("2026-12-31").somarDias(1).toString(), "2027-01-01");
});

test("histórico cobre 30 dias contando hoje", () => {
  const { inicio, fim } = HistoricoDeVendas.periodo(DataDaVenda.de("2026-12-01"));
  assert.equal(inicio.toString(), "2026-11-02");
  assert.equal(fim.toString(), "2026-12-01");
});

test("histórico lista as mais recentes primeiro e soma o período", () => {
  const { inicio, fim } = HistoricoDeVendas.periodo(DataDaVenda.de("2026-12-01"));
  const antiga = Venda.nova(10, "PIX", "primeira", DataDaVenda.de("2026-11-02"));
  const nova = Venda.nova(20, "DINHEIRO", "segunda", DataDaVenda.de("2026-12-01"));
  const json = new HistoricoDeVendas(inicio, fim, [antiga, nova]).toJSON();
  assert.deepEqual(json.vendas.map((v) => v.observacao), ["segunda", "primeira"]);
  assert.equal(json.resumo.total, 30);
  assert.equal(json.dias, 30);
});
