import type { CodigoFormaDePagamento } from "../services/types";

/** As formas de pagamento como aparecem na tela (mesma ordem dos relatórios do server). */
export class FormaDePagamento {
  private static readonly NOMES: Record<CodigoFormaDePagamento, string> = {
    DINHEIRO: "Dinheiro",
    PIX: "Pix",
    CARTAO_DEBITO: "Cartão de débito",
    CARTAO_CREDITO: "Cartão de crédito",
  };

  private static readonly NOMES_CURTOS: Record<CodigoFormaDePagamento, string> = {
    DINHEIRO: "Dinheiro",
    PIX: "Pix",
    CARTAO_DEBITO: "Débito",
    CARTAO_CREDITO: "Crédito",
  };

  public static codigos(): CodigoFormaDePagamento[] {
    return ["DINHEIRO", "PIX", "CARTAO_DEBITO", "CARTAO_CREDITO"];
  }

  public static nome(codigo: CodigoFormaDePagamento): string {
    return FormaDePagamento.NOMES[codigo];
  }

  /** Para colunas de tabela e botões ("Débito" em vez de "Cartão de débito"). */
  public static nomeCurto(codigo: CodigoFormaDePagamento): string {
    return FormaDePagamento.NOMES_CURTOS[codigo];
  }
}
