import { DataDaVenda } from "./DataDaVenda";
import { ResumoDeVendas } from "./ResumoDeVendas";
import { Venda } from "./Venda";

/**
 * As vendas recentes, para conferir e corrigir no painel: só os últimos 30 dias
 * (contando hoje), da mais nova para a mais antiga.
 * As vendas mais antigas continuam guardadas no banco (os relatórios mensais usam);
 * elas só deixam de aparecer no histórico.
 */
export class HistoricoDeVendas {
  public static readonly DIAS = 30;

  private readonly vendas: readonly Venda[];

  constructor(
    private readonly inicio: DataDaVenda,
    private readonly fim: DataDaVenda,
    vendas: readonly Venda[]
  ) {
    // Mais recentes primeiro: é o que mais se procura para corrigir.
    this.vendas = [...vendas].reverse();
  }

  /** Período do histórico terminando em `hoje`: hoje e os 29 dias anteriores. */
  public static periodo(hoje: DataDaVenda = DataDaVenda.hoje()): { inicio: DataDaVenda; fim: DataDaVenda } {
    return { inicio: hoje.somarDias(-(HistoricoDeVendas.DIAS - 1)), fim: hoje };
  }

  public toJSON() {
    return {
      inicio: this.inicio.toString(),
      fim: this.fim.toString(),
      dias: HistoricoDeVendas.DIAS,
      resumo: new ResumoDeVendas(this.vendas).toJSON(),
      vendas: this.vendas.map((venda) => venda.toJSON()),
    };
  }
}
