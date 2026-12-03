import { RowDataPacket } from "mysql2/promise";
import { CodigoBandeira } from "../module/BandeiraDoCartao";
import { ConfiguracaoDoCredito } from "../module/ConfiguracaoDoCredito";
import { TabelaDeTaxas } from "../module/TabelaDeTaxas";
import { Repositorio } from "./Repositorio";

interface LinhaTaxa extends RowDataPacket {
  bandeira: CodigoBandeira;
  parcelas: number;
  taxa: number;
}

interface LinhaSimulacao extends RowDataPacket {
  ativa: number;
}

/**
 * Configuração do crédito no balcão: as taxas de cada bandeira e número de parcelas
 * (tabela "taxas_cartao") e se a simulação está ligada (tabela "simulacao_credito", uma linha só).
 */
export class TaxaRepository extends Repositorio {
  private static readonly CRIAR_TAXAS = `
    CREATE TABLE IF NOT EXISTS taxas_cartao (
      bandeira enum('VISA','MASTERCARD','ELO','HIPERCARD','AMEX') COLLATE utf8mb4_unicode_ci NOT NULL,
      parcelas tinyint NOT NULL,
      taxa decimal(5,2) NOT NULL,
      atualizado_em timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (bandeira, parcelas)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

  private static readonly CRIAR_SIMULACAO = `
    CREATE TABLE IF NOT EXISTS simulacao_credito (
      id tinyint NOT NULL,
      ativa tinyint(1) NOT NULL,
      atualizado_em timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

  private async preparar(): Promise<void> {
    await this.garantirTabela(TaxaRepository.CRIAR_TAXAS);
    await this.garantirTabela(TaxaRepository.CRIAR_SIMULACAO);
  }

  /** Taxas gravadas (ou as de exemplo, se nada foi salvo) e se a simulação está ligada (padrão: não). */
  public async buscar(): Promise<ConfiguracaoDoCredito> {
    await this.preparar();
    const [taxas] = await this.pool.execute<LinhaTaxa[]>("SELECT bandeira, parcelas, taxa FROM taxas_cartao");
    const [simulacao] = await this.pool.execute<LinhaSimulacao[]>("SELECT ativa FROM simulacao_credito WHERE id = 1");
    const gravadas = new Map<CodigoBandeira, Map<number, number>>();
    for (const linha of taxas) {
      const daBandeira = gravadas.get(linha.bandeira) ?? new Map<number, number>();
      daBandeira.set(Number(linha.parcelas), Number(linha.taxa));
      gravadas.set(linha.bandeira, daBandeira);
    }
    return new ConfiguracaoDoCredito(TabelaDeTaxas.restaurar(gravadas), taxas.length > 0, simulacao[0]?.ativa === 1);
  }

  /** Grava a tabela inteira (substitui as taxas anteriores). */
  public async salvarTaxas(tabela: TabelaDeTaxas): Promise<void> {
    await this.preparar();
    await this.pool.query(
      `INSERT INTO taxas_cartao (bandeira, parcelas, taxa) VALUES ?
       ON DUPLICATE KEY UPDATE taxa = VALUES(taxa)`,
      [tabela.linhas().map((l) => [l.bandeira, l.parcelas, l.taxa])]
    );
  }

  public async salvarSimulacaoAtiva(ativa: boolean): Promise<void> {
    await this.preparar();
    await this.pool.execute(
      "INSERT INTO simulacao_credito (id, ativa) VALUES (1, ?) ON DUPLICATE KEY UPDATE ativa = VALUES(ativa)",
      [ativa ? 1 : 0]
    );
  }
}
