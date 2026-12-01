import { DataDaVenda } from "./DataDaVenda";

/** Um mês no formato AAAA-MM, com navegação (anterior/próximo) e nome por extenso. */
export class MesReferencia {
  private static readonly FORMATO_NOME = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  private static readonly FORMATO_SO_MES = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    timeZone: "UTC",
  });

  private readonly ano: number;
  private readonly mes: number;

  constructor(texto: string) {
    this.ano = Number(texto.slice(0, 4));
    this.mes = Number(texto.slice(5, 7));
  }

  public static atual(): MesReferencia {
    return new MesReferencia(DataDaVenda.hoje().mes());
  }

  public static ehValido(texto: string | null): texto is string {
    return !!texto && /^\d{4}-(0[1-9]|1[0-2])$/.test(texto);
  }

  public somarMeses(quantidade: number): MesReferencia {
    const data = new Date(Date.UTC(this.ano, this.mes - 1 + quantidade, 1));
    return new MesReferencia(data.toISOString().slice(0, 7));
  }

  public ehAtual(): boolean {
    return this.toString() === MesReferencia.atual().toString();
  }

  public ehFuturo(): boolean {
    return this.toString() > MesReferencia.atual().toString();
  }

  /** "novembro de 2026" */
  public formatar(): string {
    return MesReferencia.FORMATO_NOME.format(new Date(Date.UTC(this.ano, this.mes - 1, 1)));
  }

  /** "novembro" */
  public nomeDoMes(): string {
    return MesReferencia.FORMATO_SO_MES.format(new Date(Date.UTC(this.ano, this.mes - 1, 1)));
  }

  public toString(): string {
    return `${this.ano}-${String(this.mes).padStart(2, "0")}`;
  }
}
