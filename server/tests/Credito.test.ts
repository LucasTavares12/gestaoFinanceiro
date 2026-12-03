import { test } from "node:test";
import assert from "node:assert/strict";
import { Venda } from "../src/module/Venda";
import { DataDaVenda } from "../src/module/DataDaVenda";
import { BandeiraDoCartao } from "../src/module/BandeiraDoCartao";
import { TabelaDeTaxas } from "../src/module/TabelaDeTaxas";
import { ConfiguracaoDoCredito } from "../src/module/ConfiguracaoDoCredito";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";

const DIA = DataDaVenda.de("2026-12-02");

/** Taxas iguais em todas as bandeiras, de 1x a 10x, no formato que o painel envia. */
function bandeirasCom(taxas: unknown[]) {
  return BandeiraDoCartao.todas().map((b) => ({ codigo: b.getCodigo(), taxas }));
}

const TAXAS_NUMEROS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const TAXAS = TabelaDeTaxas.deDados(bandeirasCom(TAXAS_NUMEROS));

test("simulação repassa a taxa: valor cobrado = valor da venda ÷ (1 − taxa)", () => {
  const opcao = TAXAS.opcao(100, BandeiraDoCartao.VISA, 3);
  assert.equal(opcao.taxa, 5);
  assert.equal(opcao.valorCobrado, 105.26); // 100 / 0,95
  assert.equal(opcao.valorParcela, 35.09);
});

test("simulação mostra de 1x (à vista) a 10x", () => {
  const opcoes = TAXAS.simular(250, BandeiraDoCartao.ELO);
  assert.deepEqual(
    opcoes.map((o) => o.parcelas),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  );
  assert.equal(opcoes[0].valorCobrado, 257.73); // 250 / 0,97
  assert.equal(opcoes[9].valorParcela, 28.41); // 250 / 0,88 = 284,09 em 10x
});

test("cada bandeira usa a sua própria taxa", () => {
  const lista = bandeirasCom(TAXAS_NUMEROS);
  lista[0] = { codigo: "VISA", taxas: TAXAS_NUMEROS.map((t) => t + 1) };
  const tabela = TabelaDeTaxas.deDados(lista);
  assert.equal(tabela.opcao(100, BandeiraDoCartao.VISA, 3).valorCobrado, 106.38); // 100 / 0,94
  assert.equal(tabela.opcao(100, BandeiraDoCartao.ELO, 3).valorCobrado, 105.26);
});

test("venda no crédito guarda o valor da venda e, à parte, bandeira, parcelas e valor cobrado", () => {
  const venda = Venda.nova(100, "CARTAO_CREDITO", null, DIA, null, { bandeira: "MASTERCARD", parcelas: 3 }, TAXAS);
  assert.equal(venda.getValor(), 100);
  assert.equal(venda.getValorRecebido(), 100);
  assert.deepEqual(venda.toJSON().credito, {
    bandeira: "MASTERCARD",
    bandeiraNome: "Mastercard",
    parcelas: 3,
    valorCobrado: 105.26,
    valorParcela: 35.09,
  });
});

test("crédito sem simulação: só valor e forma, sem parcelamento", () => {
  assert.equal(Venda.nova(80, "CARTAO_CREDITO", null, DIA).getCredito(), null);
  assert.equal(Venda.nova(80, "CARTAO_CREDITO", null, DIA).toJSON().credito, null);
});

test("recusa parcelamento fora do crédito, bandeira desconhecida e parcelas fora de 1x–10x", () => {
  const nova = (forma: string, credito: unknown) => () => Venda.nova(50, forma, null, DIA, null, credito, TAXAS);
  assert.throws(nova("PIX", { bandeira: "VISA", parcelas: 2 }), ErroDeValidacao);
  assert.throws(nova("CARTAO_CREDITO", { bandeira: "XPTO", parcelas: 2 }), ErroDeValidacao);
  assert.throws(nova("CARTAO_CREDITO", { bandeira: "VISA", parcelas: 0 }), ErroDeValidacao);
  assert.throws(nova("CARTAO_CREDITO", { bandeira: "VISA", parcelas: 11 }), ErroDeValidacao);
  assert.throws(nova("CARTAO_CREDITO", { bandeira: "VISA", parcelas: 2.5 }), ErroDeValidacao);
});

test("corrigir sem mudar valor nem escolha mantém o valor cobrado na época, mesmo com taxas novas", () => {
  const venda = Venda.nova(100, "CARTAO_CREDITO", null, DIA, null, { bandeira: "VISA", parcelas: 3 }, TAXAS);
  const taxasNovas = TabelaDeTaxas.deDados(bandeirasCom(TAXAS_NUMEROS.map((t) => t + 1)));
  venda.corrigir(100, "CARTAO_CREDITO", "obs", null, { bandeira: "VISA", parcelas: 3 }, taxasNovas);
  assert.equal(venda.getCredito()?.getValorCobrado(), 105.26);

  venda.corrigir(100, "CARTAO_CREDITO", "obs", null, { bandeira: "VISA", parcelas: 4 }, taxasNovas);
  assert.equal(venda.getCredito()?.getValorCobrado(), 107.53); // 100 / 0,93

  venda.corrigir(100, "PIX", null, null, null, taxasNovas);
  assert.equal(venda.getCredito(), null);
});

test("tabela de taxas: recusa taxa negativa, absurda, incompleta ou faltando bandeira; aceita vírgula", () => {
  assert.throws(() => TabelaDeTaxas.deDados(bandeirasCom([-1, 4, 5, 6, 7, 8, 9, 10, 11, 12])), ErroDeValidacao);
  assert.throws(() => TabelaDeTaxas.deDados(bandeirasCom([3, 4, 5, 6, 7, 8, 9, 10, 11, 60])), ErroDeValidacao);
  assert.throws(() => TabelaDeTaxas.deDados(bandeirasCom([3, 4, 5])), ErroDeValidacao);
  assert.throws(() => TabelaDeTaxas.deDados([{ codigo: "VISA", taxas: TAXAS_NUMEROS }]), ErroDeValidacao);
  assert.throws(() => TabelaDeTaxas.deDados(undefined), ErroDeValidacao);
  const comVirgula = TabelaDeTaxas.deDados(bandeirasCom(TAXAS_NUMEROS.map((t) => `${t},5`)));
  assert.equal(comVirgula.taxa(BandeiraDoCartao.VISA, 1), 3.5);
});

test("taxas gravadas pela metade completam o resto com o exemplo", () => {
  const tabela = TabelaDeTaxas.restaurar(new Map([["VISA", new Map([[1, 2.5]])]]));
  assert.equal(tabela.taxa(BandeiraDoCartao.VISA, 1), 2.5);
  assert.equal(tabela.taxa(BandeiraDoCartao.VISA, 2), TabelaDeTaxas.exemplo().taxa(BandeiraDoCartao.VISA, 2));
});

test("configuração padrão: simulação desligada e taxas de exemplo não configuradas", () => {
  const json = ConfiguracaoDoCredito.padrao().toJSON();
  assert.equal(json.simulacaoAtiva, false);
  assert.equal(json.configurada, false);
  assert.equal(json.maximoDeParcelas, 10);
  assert.equal(json.bandeiras.length, 5);
  assert.equal(new ConfiguracaoDoCredito(TAXAS, true, true).toJSON().simulacaoAtiva, true);
});
