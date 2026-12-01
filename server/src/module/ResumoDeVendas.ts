import { CodigoFormaDePagamento, FormaDePagamento } from "./FormaDePagamento";
import { ResumoDeTrocos } from "./ResumoDeTrocos";
import { Venda } from "./Venda";

interface Acumulado {
  quantidade: number;
  centavos: number;
}

/**
 * A "soma do fim do expediente" de um conjunto de vendas (um dia ou um mês):
 * total vendido, quantidade, ticket médio e quanto foi vendido em cada forma de pagamento.
 * Também mostra o caminho do dinheiro: total recebido − troco (em dinheiro + em Pix)
 * = total vendido, que é a soma dos valores das vendas.
 * Soma em centavos inteiros para o total bater exatamente com as vendas.
 */
export class ResumoDeVendas {
  private readonly totalEmCentavos: number;
  private readonly recebidoEmCentavos: number;
  private readonly quantidade: number;
  private readonly porForma = new Map<CodigoFormaDePagamento, Acumulado>();
  private readonly trocos: ResumoDeTrocos;

  constructor(vendas: readonly Venda[]) {
    for (const forma of FormaDePagamento.todas()) {
      this.porForma.set(forma.getCodigo(), { quantidade: 0, centavos: 0 });
    }

    let total = 0;
    let recebido = 0;
    for (const venda of vendas) {
      const centavos = venda.getValorEmCentavos();
      total += centavos;
      recebido += venda.getValorRecebidoEmCentavos();
      const acumulado = this.porForma.get(venda.getForma().getCodigo()) as Acumulado;
      acumulado.quantidade += 1;
      acumulado.centavos += centavos;
    }

    this.totalEmCentavos = total;
    this.recebidoEmCentavos = recebido;
    this.quantidade = vendas.length;
    this.trocos = new ResumoDeTrocos(vendas);
  }

  /** Total vendido (já sem o troco). */
  public getTotal(): number {
    return this.totalEmCentavos / 100;
  }

  /** Tudo o que os clientes entregaram (vendas + troco devolvido). */
  public getTotalRecebido(): number {
    return this.recebidoEmCentavos / 100;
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

  public getTrocos(): ResumoDeTrocos {
    return this.trocos;
  }

  public toJSON() {
    return {
      total: this.getTotal(),
      totalRecebido: this.getTotalRecebido(),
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
      troco: this.trocos.toJSON(),
    };
  }
}
