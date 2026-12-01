import { FormaDePagamento } from "./FormaDePagamento";
import { Venda } from "./Venda";

/**
 * As saídas de troco de um conjunto de vendas (um dia ou um mês): quanto foi
 * devolvido em dinheiro (saiu da gaveta) e quanto em Pix (saiu da conta).
 * Total recebido − estes trocos = total vendido.
 * Soma em centavos inteiros, como o ResumoDeVendas.
 */
export class ResumoDeTrocos {
  private static readonly FORMAS: readonly FormaDePagamento[] = [FormaDePagamento.DINHEIRO, FormaDePagamento.PIX];

  private readonly porForma = new Map<FormaDePagamento, { quantidade: number; centavos: number }>();

  constructor(vendas: readonly Venda[]) {
    for (const forma of ResumoDeTrocos.FORMAS) {
      this.porForma.set(forma, { quantidade: 0, centavos: 0 });
    }
    for (const venda of vendas) {
      const troco = venda.getTroco();
      const acumulado = troco ? this.porForma.get(troco.getForma()) : undefined;
      if (troco && acumulado) {
        acumulado.quantidade += 1;
        acumulado.centavos += troco.getValorEmCentavos();
      }
    }
  }

  public getTotal(): number {
    return [...this.porForma.values()].reduce((soma, f) => soma + f.centavos, 0) / 100;
  }

  public getQuantidade(): number {
    return [...this.porForma.values()].reduce((soma, f) => soma + f.quantidade, 0);
  }

  public totalDaForma(forma: FormaDePagamento): number {
    return (this.porForma.get(forma)?.centavos ?? 0) / 100;
  }

  public toJSON() {
    return {
      total: this.getTotal(),
      quantidade: this.getQuantidade(),
      porForma: ResumoDeTrocos.FORMAS.map((forma) => {
        const acumulado = this.porForma.get(forma) as { quantidade: number; centavos: number };
        return {
          codigo: forma.getCodigo(),
          nome: forma.getNome(),
          quantidade: acumulado.quantidade,
          total: acumulado.centavos / 100,
        };
      }),
    };
  }
}
