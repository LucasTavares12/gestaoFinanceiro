import { DataDaVenda } from "../module/DataDaVenda";
import { MesReferencia } from "../module/MesReferencia";
import { RelatorioDiario } from "../module/RelatorioDiario";
import { RelatorioMensal } from "../module/RelatorioMensal";
import { VendaRepository } from "../repositories/VendaRepository";
import { MetaService } from "./MetaService";

/** Monta os relatórios (dia, mês e o dashboard) a partir das vendas gravadas. */
export class RelatorioService {
  constructor(
    private readonly vendas = new VendaRepository(),
    private readonly metas = new MetaService()
  ) {}

  public async diario(data: DataDaVenda): Promise<RelatorioDiario> {
    const vendas = await this.vendas.listarDoPeriodo(data.toString(), data.toString());
    return new RelatorioDiario(data, vendas);
  }

  public async mensal(mes: MesReferencia): Promise<RelatorioMensal> {
    const anterior = mes.anterior();
    const [vendasDoMes, vendasDoAnterior] = await Promise.all([
      this.vendas.listarDoPeriodo(mes.primeiroDia(), mes.ultimoDia()),
      this.vendas.listarDoPeriodo(anterior.primeiroDia(), anterior.ultimoDia()),
    ]);
    return new RelatorioMensal(mes, vendasDoMes, vendasDoAnterior);
  }

  /** Tudo o que a tela inicial do painel mostra: o mês atual e o progresso da meta (se houver). */
  public async dashboard() {
    const mes = DataDaVenda.hoje().getMes();
    const [mensal, meta] = await Promise.all([this.mensal(mes), this.metas.buscar(mes)]);
    return { mes: mensal.toJSON(), meta: meta ? meta.progresso(mensal.getResumo().getTotal()) : null };
  }
}
