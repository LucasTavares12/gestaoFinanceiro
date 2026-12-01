import { DataDaVenda } from "./DataDaVenda";
import { ResumoDeVendas } from "./ResumoDeVendas";
import { Venda } from "./Venda";

/** A página do caderno de um dia: as vendas daquela data e a soma delas. */
export class RelatorioDiario {
  private readonly resumo: ResumoDeVendas;

  constructor(
    private readonly data: DataDaVenda,
    private readonly vendas: readonly Venda[]
  ) {
    this.resumo = new ResumoDeVendas(vendas);
  }

  public getResumo(): ResumoDeVendas {
    return this.resumo;
  }

  public toJSON() {
    return {
      data: this.data.toString(),
      resumo: this.resumo.toJSON(),
      vendas: this.vendas.map((venda) => venda.toJSON()),
    };
  }
}
