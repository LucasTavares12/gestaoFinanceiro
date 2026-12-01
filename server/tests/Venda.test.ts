import { test } from "node:test";
import assert from "node:assert/strict";
import { Venda } from "../src/module/Venda";
import { DataDaVenda } from "../src/module/DataDaVenda";
import { FormaDePagamento } from "../src/module/FormaDePagamento";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";

const DIA = DataDaVenda.de("2026-11-29");

test("venda nova guarda valor, forma, observação e data", () => {
  const venda = Venda.nova(89.9, "PIX", "  calça jeans  ", DIA);
  assert.equal(venda.getValor(), 89.9);
  assert.equal(venda.getForma(), FormaDePagamento.PIX);
  assert.equal(venda.getObservacao(), "calça jeans");
  assert.equal(venda.getData().toString(), "2026-11-29");
  assert.equal(venda.getId(), null);
});

test("aceita valor como texto, com vírgula ou ponto", () => {
  assert.equal(Venda.nova("49,90", "DINHEIRO", null, DIA).getValor(), 49.9);
  assert.equal(Venda.nova("120.5", "DINHEIRO", null, DIA).getValor(), 120.5);
});

test("arredonda para centavos", () => {
  assert.equal(Venda.nova(10.005, "PIX", null, DIA).getValorEmCentavos(), 1001);
});

test("recusa valor zero, negativo, vazio ou alto demais", () => {
  for (const valor of [0, -5, "", "abc", null, undefined, Venda.VALOR_MAXIMO + 1]) {
    assert.throws(() => Venda.nova(valor, "PIX", null, DIA), ErroDeValidacao, `valor ${String(valor)}`);
  }
});

test("recusa forma de pagamento desconhecida", () => {
  assert.throws(() => Venda.nova(10, "BOLETO", null, DIA), ErroDeValidacao);
  assert.throws(() => Venda.nova(10, undefined, null, DIA), ErroDeValidacao);
});

test("observação vazia vira null e longa demais é recusada", () => {
  assert.equal(Venda.nova(10, "PIX", "   ", DIA).getObservacao(), null);
  assert.throws(() => Venda.nova(10, "PIX", "x".repeat(256), DIA), ErroDeValidacao);
});

test("corrigir valida tudo antes de mudar (não fica pela metade)", () => {
  const venda = Venda.nova(50, "PIX", "blusa", DIA);
  assert.throws(() => venda.corrigir(80, "BOLETO", "outra"), ErroDeValidacao);
  assert.equal(venda.getValor(), 50);
  assert.equal(venda.getObservacao(), "blusa");

  venda.corrigir(80, "CARTAO_CREDITO", "");
  assert.equal(venda.getValor(), 80);
  assert.equal(venda.getForma(), FormaDePagamento.CARTAO_CREDITO);
  assert.equal(venda.getObservacao(), null);
});

test("toJSON mostra o código e o nome da forma de pagamento", () => {
  const json = Venda.nova(10, "CARTAO_DEBITO", null, DIA).toJSON();
  assert.equal(json.formaPagamento, "CARTAO_DEBITO");
  assert.equal(json.formaPagamentoNome, "Cartão de débito");
});
