import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { MesReferencia } from "./MesReferencia";
import { RelogioDaLoja } from "./RelogioDaLoja";

/**
 * O dia de uma venda (a "página do caderno"), sempre no formato AAAA-MM-DD.
 * Objeto de valor: só existe se for uma data real do calendário.
 */
export class DataDaVenda {
  private static readonly FORMATO = /^(\d{4})-(\d{2})-(\d{2})$/;

  private constructor(private readonly valor: string) {}

  public static de(texto: unknown): DataDaVenda {
    const valor = String(texto ?? "");
    const encontrado = DataDaVenda.FORMATO.exec(valor);
    if (!encontrado) {
      throw new ErroDeValidacao("Data inválida. Use o formato AAAA-MM-DD.");
    }
    const [ano, mes, dia] = [Number(encontrado[1]), Number(encontrado[2]), Number(encontrado[3])];
    const data = new Date(Date.UTC(ano, mes - 1, dia));
    // 2026-02-31 viraria 03 de março: se o dia "andou", a data não existe.
    if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) {
      throw new ErroDeValidacao("Data inválida: esse dia não existe no calendário.");
    }
    return new DataDaVenda(valor);
  }

  /** Hoje, no fuso da loja. */
  public static hoje(): DataDaVenda {
    return new DataDaVenda(RelogioDaLoja.hoje());
  }

  public getMes(): MesReferencia {
    return MesReferencia.de(this.valor.slice(0, 7));
  }

  public igual(outra: DataDaVenda): boolean {
    return this.valor === outra.valor;
  }

  public toString(): string {
    return this.valor;
  }
}
