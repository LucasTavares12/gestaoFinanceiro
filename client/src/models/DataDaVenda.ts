/**
 * Um dia no formato AAAA-MM-DD (o mesmo do server), com os jeitos de mostrar
 * na tela. "Hoje" é calculado no horário de Brasília, igual ao server.
 */
export class DataDaVenda {
  private static readonly FUSO = "America/Sao_Paulo";

  private static readonly FORMATO_LONGO = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  private static readonly FORMATO_CURTO = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  });

  private static readonly FORMATO_DIA_DA_SEMANA = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    timeZone: "UTC",
  });

  private static readonly FORMATO_HORA = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: DataDaVenda.FUSO,
  });

  private readonly valor: string;

  constructor(valor: string) {
    this.valor = valor;
  }

  public static hoje(): DataDaVenda {
    return new DataDaVenda(
      new Intl.DateTimeFormat("en-CA", {
        timeZone: DataDaVenda.FUSO,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date())
    );
  }

  /** Hora em que a venda foi lançada ("14:32"), a partir do `criadoEm` do server. */
  public static hora(momento: string): string {
    return DataDaVenda.FORMATO_HORA.format(new Date(momento));
  }

  public static ehValida(texto: string | null): texto is string {
    return !!texto && /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(`${texto}T00:00:00Z`));
  }

  public somarDias(dias: number): DataDaVenda {
    const data = this.comoDate();
    data.setUTCDate(data.getUTCDate() + dias);
    return new DataDaVenda(data.toISOString().slice(0, 10));
  }

  public ehHoje(): boolean {
    return this.valor === DataDaVenda.hoje().valor;
  }

  public ehFutura(): boolean {
    return this.valor > DataDaVenda.hoje().valor;
  }

  /** "domingo, 29 de novembro de 2026" */
  public formatarLongo(): string {
    return DataDaVenda.FORMATO_LONGO.format(this.comoDate());
  }

  /** "29/11" */
  public formatarCurto(): string {
    return DataDaVenda.FORMATO_CURTO.format(this.comoDate());
  }

  /** "dom." */
  public diaDaSemana(): string {
    return DataDaVenda.FORMATO_DIA_DA_SEMANA.format(this.comoDate());
  }

  public dia(): number {
    return Number(this.valor.slice(8, 10));
  }

  public mes(): string {
    return this.valor.slice(0, 7);
  }

  public toString(): string {
    return this.valor;
  }

  private comoDate(): Date {
    return new Date(`${this.valor}T00:00:00Z`);
  }
}
