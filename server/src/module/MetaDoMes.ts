import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { DataDaVenda } from "./DataDaVenda";
import { MesReferencia } from "./MesReferencia";

/**
 * Meta de vendas de um mês (definida pelo master) e o progresso até ela:
 * quanto já foi vendido, quanto falta e quanto precisa vender por dia nos dias
 * que restam (contando hoje) para bater a meta.
 */
export class MetaDoMes {
  public static readonly VALOR_MAXIMO = 100_000_000;

  private constructor(
    private readonly mes: MesReferencia,
    private readonly valor: number
  ) {}

  public static criar(mes: MesReferencia, valor: unknown): MetaDoMes {
    const numero = typeof valor === "string" ? Number(valor.replace(",", ".")) : valor;
    if (typeof numero !== "number" || !Number.isFinite(numero)) {
      throw new ErroDeValidacao("Informe o valor da meta.");
    }
    const centavos = Math.round(numero * 100);
    if (centavos <= 0) {
      throw new ErroDeValidacao("A meta precisa ser maior que zero.");
    }
    if (centavos > MetaDoMes.VALOR_MAXIMO * 100) {
      throw new ErroDeValidacao("Meta alta demais. Confira o número digitado.");
    }
    return new MetaDoMes(mes, centavos / 100);
  }

  public getMes(): MesReferencia {
    return this.mes;
  }

  public getValor(): number {
    return this.valor;
  }

  /** Progresso com o total já vendido no mês, visto do dia `hoje`. */
  public progresso(totalVendido: number, hoje: DataDaVenda = DataDaVenda.hoje()) {
    const metaCentavos = Math.round(this.valor * 100);
    const vendidoCentavos = Math.round(totalVendido * 100);
    const faltaCentavos = Math.max(metaCentavos - vendidoCentavos, 0);
    const dias = this.mes.dias();
    const diaDeHoje = hoje.toString();
    // Mês passado: 0 dias; mês futuro: todos; mês atual: de hoje até o fim.
    const diasRestantes =
      diaDeHoje > dias[dias.length - 1] ? 0 : diaDeHoje < dias[0] ? dias.length : dias.filter((d) => d >= diaDeHoje).length;

    return {
      mes: this.mes.toString(),
      valor: this.valor,
      vendido: vendidoCentavos / 100,
      percentual: Math.round((vendidoCentavos / metaCentavos) * 1000) / 10,
      falta: faltaCentavos / 100,
      atingida: faltaCentavos === 0,
      diasRestantes,
      porDia: diasRestantes > 0 && faltaCentavos > 0 ? Math.ceil(faltaCentavos / diasRestantes) / 100 : 0,
    };
  }
}
