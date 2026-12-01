import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { RelogioDaLoja } from "./RelogioDaLoja";

/** Um mês do calendário (ex: 2026-11), usado nos relatórios mensais. */
export class MesReferencia {
  private static readonly FORMATO = /^(\d{4})-(\d{2})$/;

  private constructor(
    private readonly ano: number,
    private readonly mes: number // 1 a 12
  ) {}

  /** Lê "AAAA-MM". Qualquer outra coisa é erro de validação. */
  public static de(texto: unknown): MesReferencia {
    const encontrado = MesReferencia.FORMATO.exec(String(texto ?? ""));
    const ano = Number(encontrado?.[1]);
    const mes = Number(encontrado?.[2]);
    if (!encontrado || mes < 1 || mes > 12 || ano < 2000 || ano > 2100) {
      throw new ErroDeValidacao("Mês inválido. Use o formato AAAA-MM.");
    }
    return new MesReferencia(ano, mes);
  }

  /** O mês de hoje, no fuso da loja. */
  public static atual(): MesReferencia {
    return MesReferencia.de(RelogioDaLoja.hoje().slice(0, 7));
  }

  public anterior(): MesReferencia {
    return this.mes === 1 ? new MesReferencia(this.ano - 1, 12) : new MesReferencia(this.ano, this.mes - 1);
  }

  public quantidadeDeDias(): number {
    // Dia 0 do mês seguinte = último dia deste mês.
    return new Date(Date.UTC(this.ano, this.mes, 0)).getUTCDate();
  }

  /** Todas as datas do mês, em ordem ("2026-11-01" ... "2026-11-30"). */
  public dias(): string[] {
    return Array.from({ length: this.quantidadeDeDias() }, (_, i) =>
      `${this.toString()}-${String(i + 1).padStart(2, "0")}`
    );
  }

  public primeiroDia(): string {
    return `${this.toString()}-01`;
  }

  public ultimoDia(): string {
    return `${this.toString()}-${String(this.quantidadeDeDias()).padStart(2, "0")}`;
  }

  public toString(): string {
    return `${this.ano}-${String(this.mes).padStart(2, "0")}`;
  }
}
