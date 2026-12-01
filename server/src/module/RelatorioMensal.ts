import { DataDaVenda } from "./DataDaVenda";
import { MesReferencia } from "./MesReferencia";
import { ResumoDeVendas } from "./ResumoDeVendas";
import { Venda } from "./Venda";

/**
 * O mês inteiro: soma de cada dia, soma do mês, melhor dia e comparação com o
 * mês anterior. Todos os dias do mês aparecem (mesmo sem venda), e os dias que
 * ainda não chegaram vêm marcados como `futuro`.
 */
export class RelatorioMensal {
  private readonly resumo: ResumoDeVendas;
  private readonly resumoDoMesAnterior: ResumoDeVendas;
  private readonly dias: { data: string; resumo: ResumoDeVendas }[];

  constructor(
    private readonly mes: MesReferencia,
    vendasDoMes: readonly Venda[],
    vendasDoMesAnterior: readonly Venda[],
    private readonly hoje: DataDaVenda = DataDaVenda.hoje()
  ) {
    this.resumo = new ResumoDeVendas(vendasDoMes);
    this.resumoDoMesAnterior = new ResumoDeVendas(vendasDoMesAnterior);

    const vendasPorDia = new Map<string, Venda[]>();
    for (const venda of vendasDoMes) {
      const dia = venda.getData().toString();
      vendasPorDia.set(dia, [...(vendasPorDia.get(dia) ?? []), venda]);
    }
    this.dias = mes.dias().map((data) => ({
      data,
      resumo: new ResumoDeVendas(vendasPorDia.get(data) ?? []),
    }));
  }

  public getResumo(): ResumoDeVendas {
    return this.resumo;
  }

  /** Dia com o maior total vendido; null se o mês não teve venda. */
  public melhorDia(): { data: string; total: number } | null {
    let melhor: { data: string; total: number } | null = null;
    for (const dia of this.dias) {
      const total = dia.resumo.getTotal();
      if (total > 0 && (!melhor || total > melhor.total)) {
        melhor = { data: dia.data, total };
      }
    }
    return melhor;
  }

  /** Quanto o mês vendeu a mais (ou a menos) que o anterior, em %. null se o anterior não vendeu nada. */
  public variacaoSobreMesAnterior(): number | null {
    const anterior = this.resumoDoMesAnterior.getTotal();
    if (anterior === 0) {
      return null;
    }
    return Math.round(((this.resumo.getTotal() - anterior) / anterior) * 1000) / 10;
  }

  public toJSON() {
    const hoje = this.hoje.toString();
    return {
      mes: this.mes.toString(),
      resumo: this.resumo.toJSON(),
      dias: this.dias.map((dia) => ({
        data: dia.data,
        futuro: dia.data > hoje, // AAAA-MM-DD compara certo como texto
        resumo: dia.resumo.toJSON(),
      })),
      melhorDia: this.melhorDia(),
      mesAnterior: {
        mes: this.mes.anterior().toString(),
        total: this.resumoDoMesAnterior.getTotal(),
        quantidade: this.resumoDoMesAnterior.getQuantidade(),
      },
      variacaoPercentual: this.variacaoSobreMesAnterior(),
    };
  }
}
