import { DataDaVenda } from "../module/DataDaVenda";
import { MesReferencia } from "../module/MesReferencia";
import { RelatorioDiario } from "../module/RelatorioDiario";
import { RelatorioMensal } from "../module/RelatorioMensal";
import { VendaRepository } from "../repositories/VendaRepository";

/** Monta os relatórios (dia, mês e o dashboard) a partir das vendas gravadas. */
export class RelatorioService {
  constructor(private readonly vendas = new VendaRepository()) {}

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

  /** Tudo o que a tela inicial do painel mostra: o dia de hoje e o mês atual. */
  public async dashboard() {
    const hoje = DataDaVenda.hoje();
    const [diario, mensal] = await Promise.all([this.diario(hoje), this.mensal(hoje.getMes())]);
    return { hoje: diario.toJSON(), mes: mensal.toJSON() };
  }
}
