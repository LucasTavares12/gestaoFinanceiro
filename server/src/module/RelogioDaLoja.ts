/**
 * Diz que dia é hoje NA LOJA. O "dia" de cada venda é o da loja (padrão: horário de
 * Brasília), e não o do servidor: uma hospedagem em UTC já estaria no dia seguinte às 21h.
 */
export class RelogioDaLoja {
  private static readonly FUSO_PADRAO = "America/Sao_Paulo";

  public static fuso(): string {
    return process.env.FUSO_LOJA || RelogioDaLoja.FUSO_PADRAO;
  }

  /** Data de hoje no formato AAAA-MM-DD. */
  public static hoje(agora: Date = new Date()): string {
    // O formato en-CA já sai como AAAA-MM-DD.
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: RelogioDaLoja.fuso(),
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(agora);
  }
}
