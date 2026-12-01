import { ErroDeValidacao } from "../erros/ErroDeValidacao";

export type CodigoFormaDePagamento = "DINHEIRO" | "PIX" | "CARTAO_DEBITO" | "CARTAO_CREDITO";

/**
 * Como o cliente pagou. As formas são fixas (instâncias estáticas), então nunca
 * existe uma forma de pagamento "inventada": `deCodigo` só devolve uma das quatro.
 */
export class FormaDePagamento {
  public static readonly DINHEIRO = new FormaDePagamento("DINHEIRO", "Dinheiro");
  public static readonly PIX = new FormaDePagamento("PIX", "Pix");
  public static readonly CARTAO_DEBITO = new FormaDePagamento("CARTAO_DEBITO", "Cartão de débito");
  public static readonly CARTAO_CREDITO = new FormaDePagamento("CARTAO_CREDITO", "Cartão de crédito");

  private static readonly TODAS: readonly FormaDePagamento[] = [
    FormaDePagamento.DINHEIRO,
    FormaDePagamento.PIX,
    FormaDePagamento.CARTAO_DEBITO,
    FormaDePagamento.CARTAO_CREDITO,
  ];

  private constructor(
    private readonly codigo: CodigoFormaDePagamento,
    private readonly nome: string
  ) {}

  /** As quatro formas, sempre na mesma ordem (a ordem dos relatórios). */
  public static todas(): readonly FormaDePagamento[] {
    return FormaDePagamento.TODAS;
  }

  public static deCodigo(codigo: unknown): FormaDePagamento {
    const forma = FormaDePagamento.TODAS.find((f) => f.codigo === codigo);
    if (!forma) {
      throw new ErroDeValidacao("Escolha a forma de pagamento: dinheiro, Pix, cartão de débito ou de crédito.");
    }
    return forma;
  }

  public getCodigo(): CodigoFormaDePagamento {
    return this.codigo;
  }

  public getNome(): string {
    return this.nome;
  }
}
