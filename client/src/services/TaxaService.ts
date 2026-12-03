import { ApiClient } from "./ApiClient";
import type { CodigoBandeira, TaxasDoCreditoDTO } from "./types";

/**
 * Taxas do cartão no crédito e a simulação no balcão. Ler é público (o balcão simula as
 * parcelas); salvar as taxas e ligar/desligar a simulação é só do master.
 */
export class TaxaService extends ApiClient {
  public buscar(): Promise<TaxasDoCreditoDTO> {
    return this.get<TaxasDoCreditoDTO>("/taxas-cartao");
  }

  public salvarTaxas(bandeiras: { codigo: CodigoBandeira; taxas: number[] }[]): Promise<TaxasDoCreditoDTO> {
    return this.put<TaxasDoCreditoDTO>("/taxas-cartao", { bandeiras });
  }

  public definirSimulacao(ativa: boolean): Promise<TaxasDoCreditoDTO> {
    return this.put<TaxasDoCreditoDTO>("/taxas-cartao/simulacao", { ativa });
  }
}
