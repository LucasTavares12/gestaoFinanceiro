import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { ConfiguracaoDoCredito } from "../module/ConfiguracaoDoCredito";
import { TabelaDeTaxas } from "../module/TabelaDeTaxas";
import { TaxaRepository } from "../repositories/TaxaRepository";

/**
 * Taxas do cartão de crédito e a simulação no balcão: o balcão lê para simular as parcelas;
 * o master salva as taxas de cada bandeira e liga ou desliga a simulação no painel.
 */
export class TaxaService {
  constructor(private readonly repositorio = new TaxaRepository()) {}

  public buscar(): Promise<ConfiguracaoDoCredito> {
    return this.repositorio.buscar();
  }

  /** Recebe `{ bandeiras: [{ codigo, taxas: [1x, ..., 10x] }] }`. */
  public async salvarTaxas(dados: unknown): Promise<ConfiguracaoDoCredito> {
    const tabela = TabelaDeTaxas.deDados((dados as { bandeiras?: unknown } | null)?.bandeiras);
    await this.repositorio.salvarTaxas(tabela);
    return this.buscar();
  }

  public async definirSimulacao(ativa: unknown): Promise<ConfiguracaoDoCredito> {
    if (typeof ativa !== "boolean") {
      throw new ErroDeValidacao("Informe se a simulação fica ligada ou desligada.");
    }
    await this.repositorio.salvarSimulacaoAtiva(ativa);
    return this.buscar();
  }
}
