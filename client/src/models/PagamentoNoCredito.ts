import type { CodigoBandeira, CreditoDTO, NovoCreditoDTO, TaxasDoCreditoDTO, VendaDTO } from "../services/types";
import { Dinheiro } from "./Dinheiro";
import type { ValorDigitado } from "./ValorDigitado";

/** Uma linha da simulação: em quantas vezes, a taxa e quanto o cliente paga. */
export interface OpcaoDeParcelamento {
  parcelas: number;
  taxa: number;
  valorCobrado: number;
  valorParcela: number;
}

/**
 * Venda no cartão de crédito: a bandeira e em quantas vezes o cliente escolheu pagar.
 * Simula as parcelas como o aplicativo da maquininha, repassando a taxa ao cliente
 * (mesma conta do servidor): valor cobrado = valor da venda ÷ (1 − taxa).
 * Imutável: cada mudança devolve um objeto novo (bom para o estado do React).
 */
export class PagamentoNoCredito {
  private readonly bandeira: CodigoBandeira | null;
  private readonly parcelas: number | null;

  private constructor(bandeira: CodigoBandeira | null, parcelas: number | null) {
    this.bandeira = bandeira;
    this.parcelas = parcelas;
  }

  public static vazio(): PagamentoNoCredito {
    return new PagamentoNoCredito(null, null);
  }

  /** Para corrigir (ou desfazer) uma venda já gravada. */
  public static daVenda(venda: VendaDTO): PagamentoNoCredito {
    return venda.credito ? new PagamentoNoCredito(venda.credito.bandeira, venda.credito.parcelas) : PagamentoNoCredito.vazio();
  }

  /** A conta da simulação: o que o cliente paga em `parcelas` vezes com a `taxa` (%). */
  public static opcao(valor: number, taxa: number, parcelas: number): OpcaoDeParcelamento {
    const cobradoCentavos = Math.round(Math.round(valor * 100) / (1 - taxa / 100));
    return {
      parcelas,
      taxa,
      valorCobrado: cobradoCentavos / 100,
      valorParcela: Math.round(cobradoCentavos / parcelas) / 100,
    };
  }

  /** As opções de 1x a 10x para a bandeira escolhida (vazio sem bandeira ou sem valor). */
  public simular(taxas: TaxasDoCreditoDTO, valorDaVenda: ValorDigitado): OpcaoDeParcelamento[] {
    const daBandeira = taxas.bandeiras.find((b) => b.codigo === this.bandeira);
    if (!daBandeira || !valorDaVenda.estaPreenchido()) {
      return [];
    }
    return daBandeira.taxas.map((taxa, i) => PagamentoNoCredito.opcao(valorDaVenda.getValor(), taxa, i + 1));
  }

  public getBandeira(): CodigoBandeira | null {
    return this.bandeira;
  }

  public getParcelas(): number | null {
    return this.parcelas;
  }

  /** Trocar de bandeira mantém as parcelas (o cliente costuma já saber em quantas vezes quer). */
  public comBandeira(bandeira: CodigoBandeira): PagamentoNoCredito {
    return new PagamentoNoCredito(bandeira, this.parcelas);
  }

  public comParcelas(parcelas: number): PagamentoNoCredito {
    return new PagamentoNoCredito(this.bandeira, parcelas);
  }

  /** O que impede registrar (ou `null`). Só vale para venda no crédito. */
  public problema(formaDaVenda: string | null): string | null {
    if (formaDaVenda !== "CARTAO_CREDITO") {
      return null;
    }
    if (!this.bandeira) {
      return "Escolha a bandeira do cartão.";
    }
    if (!this.parcelas) {
      return "Escolha em quantas vezes o cliente vai pagar.";
    }
    return null;
  }

  /** O que vai para o servidor: `null` se a venda não é no crédito. */
  public paraEnvio(formaDaVenda: string | null): NovoCreditoDTO | null {
    if (formaDaVenda !== "CARTAO_CREDITO" || !this.bandeira || !this.parcelas) {
      return null;
    }
    return { bandeira: this.bandeira, parcelas: this.parcelas };
  }

  /** "Visa · 3x de R$ 35,09" (ou "Visa · à vista"), para listas e tabelas. */
  public static descrever(credito: CreditoDTO): string {
    const parcelas =
      credito.parcelas === 1 ? "à vista" : `${credito.parcelas}x de ${new Dinheiro(credito.valorParcela).formatar()}`;
    return `${credito.bandeiraNome} · ${parcelas}`;
  }
}
