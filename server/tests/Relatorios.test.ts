import { test } from "node:test";
import assert from "node:assert/strict";
import { Venda } from "../src/module/Venda";
import { DataDaVenda } from "../src/module/DataDaVenda";
import { MesReferencia } from "../src/module/MesReferencia";
import { ResumoDeVendas } from "../src/module/ResumoDeVendas";
import { RelatorioMensal } from "../src/module/RelatorioMensal";
import { FormaDePagamento } from "../src/module/FormaDePagamento";

function venda(valor: number, forma: string, data = "2026-11-10"): Venda {
  return Venda.nova(valor, forma, null, DataDaVenda.de(data));
}

test("resumo soma sem erro de arredondamento", () => {
  // 0.1 + 0.2 em ponto flutuante dá 0.30000000000000004; em centavos, 0.3.
  const resumo = new ResumoDeVendas([venda(0.1, "PIX"), venda(0.2, "PIX")]);
  assert.equal(resumo.getTotal(), 0.3);
});

test("resumo separa por forma de pagamento e calcula o ticket médio", () => {
  const resumo = new ResumoDeVendas([
    venda(100, "DINHEIRO"),
    venda(50, "PIX"),
    venda(30, "PIX"),
    venda(20, "CARTAO_CREDITO"),
  ]);
  assert.equal(resumo.getTotal(), 200);
  assert.equal(resumo.getQuantidade(), 4);
  assert.equal(resumo.getTicketMedio(), 50);
  assert.equal(resumo.totalDaForma(FormaDePagamento.PIX), 80);
  assert.equal(resumo.totalDaForma(FormaDePagamento.CARTAO_DEBITO), 0);

  const pix = resumo.toJSON().porFormaDePagamento.find((f) => f.codigo === "PIX");
  assert.deepEqual(pix, { codigo: "PIX", nome: "Pix", quantidade: 2, total: 80, percentual: 40 });
});

test("resumo vazio não divide por zero", () => {
  const resumo = new ResumoDeVendas([]);
  assert.equal(resumo.getTotal(), 0);
  assert.equal(resumo.getTicketMedio(), 0);
  assert.equal(resumo.toJSON().porFormaDePagamento.length, 4);
});

test("relatório mensal traz todos os dias, o melhor dia e a variação", () => {
  const relatorio = new RelatorioMensal(
    MesReferencia.de("2026-11"),
    [venda(100, "PIX", "2026-11-02"), venda(300, "DINHEIRO", "2026-11-05"), venda(50, "PIX", "2026-11-05")],
    [venda(200, "PIX", "2026-10-15")],
    DataDaVenda.de("2026-11-10")
  );
  const json = relatorio.toJSON();

  assert.equal(json.dias.length, 30);
  assert.equal(json.resumo.total, 450);
  assert.deepEqual(json.melhorDia, { data: "2026-11-05", total: 350 });
  assert.equal(json.dias[4].resumo.total, 350);
  assert.equal(json.dias[9].futuro, false); // dia 10 é hoje
  assert.equal(json.dias[10].futuro, true);
  assert.deepEqual(json.mesAnterior, { mes: "2026-10", total: 200, quantidade: 1 });
  assert.equal(json.variacaoPercentual, 125);
});

test("sem vendas no mês anterior, não há variação", () => {
  const relatorio = new RelatorioMensal(MesReferencia.de("2026-11"), [venda(10, "PIX")], []);
  assert.equal(relatorio.variacaoSobreMesAnterior(), null);
});
