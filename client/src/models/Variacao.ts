/** Variação percentual entre dois períodos ("+12,5%" / "−3%"), com o sentido. */
export class Variacao {
  private static readonly FORMATO = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });

  private readonly percentual: number | null;

  constructor(percentual: number | null) {
    this.percentual = percentual;
  }

  public existe(): boolean {
    return this.percentual !== null;
  }

  public sentido(): "alta" | "queda" | "igual" {
    if (!this.percentual) {
      return "igual";
    }
    return this.percentual > 0 ? "alta" : "queda";
  }

  public formatar(): string {
    return this.percentual === null ? "" : `${Variacao.FORMATO.format(this.percentual)}%`;
  }
}
