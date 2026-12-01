import { CodigoFormaDePagamento, FormaDePagamento } from "./FormaDePagamento";
import { Venda } from "./Venda";

interface Acumulado {
  quantidade: number;
  centavos: number;
}

/**
 * A "soma do fim do expediente" de um conjunto de vendas (um dia ou um mês):
 * total, quantidade, ticket médio e quanto entrou em cada forma de pagamento.
 * Soma em centavos inteiros para o total bater exatamente com as vendas.
 */
export class ResumoDeVendas {
  private readonly totalEmCentavos: number;
  private readonly quantidade: number;
  private readonly porForma = new Map<CodigoFormaDePagamento, Acumulado>();

  constructor(vendas: readonly Venda[]) {
    for (const forma of FormaDePagamento.todas()) {
      this.porForma.set(forma.getCodigo(), { quantidade: 0, centavos: 0 });
    }

    let total = 0;
    for (const venda of vendas) {
      const centavos = venda.getValorEmCentavos();
      total += centavos;
      const acumulado = this.porForma.get(venda.getForma().getCodigo()) as Acumulado;
      acumulado.quantidade += 1;
      acumulado.centavos += centavos;
    }

    this.totalEmCentavos = total;
    this.quantidade = vendas.length;
  }

  public getTotal(): number {
    return this.totalEmCentavos / 100;
  }

  public getQuantidade(): number {
    return this.quantidade;
  }

  /** Valor médio por venda; 0 quando não houve venda. */
  public getTicketMedio(): number {
    return this.quantidade === 0 ? 0 : Math.round(this.totalEmCentavos / this.quantidade) / 100;
  }

  public totalDaForma(forma: FormaDePagamento): number {
    return (this.porForma.get(forma.getCodigo())?.centavos ?? 0) / 100;
  }

  public toJSON() {
    return {
      total: this.getTotal(),
      quantidade: this.quantidade,
      ticketMedio: this.getTicketMedio(),
      porFormaDePagamento: FormaDePagamento.todas().map((forma) => {
        const acumulado = this.porForma.get(forma.getCodigo()) as Acumulado;
        return {
          codigo: forma.getCodigo(),
          nome: forma.getNome(),
          quantidade: acumulado.quantidade,
          total: acumulado.centavos / 100,
          percentual:
            this.totalEmCentavos === 0
              ? 0
              : Math.round((acumulado.centavos / this.totalEmCentavos) * 1000) / 10,
        };
      }),
    };
  }
}
