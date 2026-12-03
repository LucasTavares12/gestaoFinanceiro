import { test } from "node:test";
import assert from "node:assert/strict";
import { DataDaVenda } from "../src/module/DataDaVenda";
import { MesReferencia } from "../src/module/MesReferencia";
import { MetaDoMes } from "../src/module/MetaDoMes";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";

const DEZEMBRO = MesReferencia.de("2026-12");

test("progresso: vendido, percentual, quanto falta e quanto por dia até o fim do mês", () => {
  const meta = MetaDoMes.criar(DEZEMBRO, "25000");
  const p = meta.progresso(15200, DataDaVenda.de("2026-12-02"));
  assert.equal(p.percentual, 60.8);
  assert.equal(p.falta, 9800);
  assert.equal(p.diasRestantes, 30); // de 02/12 a 31/12, contando hoje
  assert.equal(p.porDia, 326.67); // arredonda para cima: vendendo isso por dia, bate a meta
  assert.equal(p.atingida, false);
});

test("meta batida: falta zero e passa de 100%", () => {
  const p = MetaDoMes.criar(DEZEMBRO, 1000).progresso(1250.5, DataDaVenda.de("2026-12-20"));
  assert.equal(p.atingida, true);
  assert.equal(p.falta, 0);
  assert.equal(p.porDia, 0);
  assert.equal(p.percentual, 125.1);
});

test("mês que já passou não tem dias restantes", () => {
  const p = MetaDoMes.criar(DEZEMBRO, 1000).progresso(500, DataDaVenda.de("2027-01-05"));
  assert.equal(p.diasRestantes, 0);
  assert.equal(p.porDia, 0);
});

test("recusa meta zero, negativa, texto ou absurda", () => {
  assert.throws(() => MetaDoMes.criar(DEZEMBRO, 0), ErroDeValidacao);
  assert.throws(() => MetaDoMes.criar(DEZEMBRO, -5), ErroDeValidacao);
  assert.throws(() => MetaDoMes.criar(DEZEMBRO, "muito"), ErroDeValidacao);
  assert.throws(() => MetaDoMes.criar(DEZEMBRO, 1e12), ErroDeValidacao);
});
