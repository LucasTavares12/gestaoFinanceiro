import { test } from "node:test";
import assert from "node:assert/strict";
import { Venda } from "../src/module/Venda";
import { Troco } from "../src/module/Troco";
import { DataDaVenda } from "../src/module/DataDaVenda";
import { FormaDePagamento } from "../src/module/FormaDePagamento";
import { ResumoDeVendas } from "../src/module/ResumoDeVendas";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";

const DIA = DataDaVenda.de("2026-12-01");

test("venda em dinheiro com valor certinho: sem troco, recebido = valor da venda", () => {
  const venda = Venda.nova(50, "DINHEIRO", null, DIA, null);
  assert.equal(venda.getTroco(), null);
  assert.equal(venda.getValorRecebido(), 50);
  assert.equal(venda.toJSON().troco, null);
});

test("venda de R$ 49,90 paga com R$ 100: troco de R$ 50,10, em dinheiro ou Pix", () => {
  const venda = Venda.nova(49.9, "DINHEIRO", null, DIA, { valor: "50,10", forma: "DINHEIRO" });
  assert.equal(venda.getValor(), 49.9);
  assert.equal(venda.getValorRecebido(), 100);
  assert.equal(venda.getTroco()?.getForma(), FormaDePagamento.DINHEIRO);

  const emPix = Venda.nova(30, "DINHEIRO", null, DIA, { valor: 20, forma: "PIX" });
  assert.equal(emPix.toJSON().valorRecebido, 50);
  assert.deepEqual(emPix.toJSON().troco, { valor: 20, forma: "PIX", formaNome: "Pix" });
});

test("troco só em venda paga em dinheiro, devolvido em dinheiro ou Pix e positivo", () => {
  assert.throws(() => Venda.nova(30, "PIX", null, DIA, { valor: 5, forma: "DINHEIRO" }), ErroDeValidacao);
  assert.throws(() => Troco.criar(5, "CARTAO_DEBITO"), ErroDeValidacao);
  assert.throws(() => Troco.criar(0, "PIX"), ErroDeValidacao);
  assert.throws(() => Troco.criar("abc", "PIX"), ErroDeValidacao);
  assert.throws(() => Troco.deDados("5"), ErroDeValidacao);
});

test("corrigir pode tirar ou pôr o troco, e trocar para cartão exige tirar o troco", () => {
  const venda = Venda.nova(49.9, "DINHEIRO", null, DIA, { valor: 50.1, forma: "DINHEIRO" });
  assert.throws(() => venda.corrigir(49.9, "CARTAO_CREDITO", null, { valor: 50.1, forma: "DINHEIRO" }), ErroDeValidacao);
  assert.equal(venda.getTroco()?.getValor(), 50.1); // não mudou nada

  venda.corrigir(49.9, "CARTAO_CREDITO", null, null);
  assert.equal(venda.getTroco(), null);
  assert.equal(venda.getValorRecebido(), 49.9);
});

test("resumo: total vendido = soma das vendas = total recebido − trocos", () => {
  const resumo = new ResumoDeVendas([
    Venda.nova(49.9, "DINHEIRO", null, DIA, { valor: 0.1, forma: "DINHEIRO" }), // recebeu 50
    Venda.nova(30, "DINHEIRO", null, DIA, { valor: 70, forma: "DINHEIRO" }), // recebeu 100
    Venda.nova(80, "DINHEIRO", null, DIA, { valor: 20, forma: "PIX" }), // recebeu 100
    Venda.nova(50, "DINHEIRO", null, DIA, null), // valor certinho
    Venda.nova(100, "PIX", null, DIA),
  ]);
  assert.equal(resumo.getTotalRecebido(), 400);
  assert.equal(resumo.getTrocos().getTotal(), 90.1);
  assert.equal(resumo.getTotal(), 309.9); // 400 − 90,10
  assert.equal(resumo.getTicketMedio(), 61.98);
  assert.equal(resumo.totalDaForma(FormaDePagamento.DINHEIRO), 209.9);
  assert.equal(resumo.getTrocos().totalDaForma(FormaDePagamento.DINHEIRO), 70.1);
  assert.equal(resumo.getTrocos().totalDaForma(FormaDePagamento.PIX), 20);
  assert.equal(resumo.toJSON().totalRecebido, 400);
});
