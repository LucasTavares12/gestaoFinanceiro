import { Pool, RowDataPacket } from "mysql2/promise";
import { Database } from "../database/Database";

/**
 * Classe base para todos os repositórios: cada um ganha acesso ao mesmo
 * pool de conexões do MySQL sem precisar repetir a lógica de obtê-lo.
 */
export abstract class Repositorio {
  // Compartilhado entre todos os repositórios: cada tabela é criada uma única vez por execução.
  private static readonly tabelasProntas = new Map<string, Promise<void>>();

  protected readonly pool: Pool;

  constructor() {
    this.pool = Database.getInstancia().getPool();
  }

  /**
   * Roda o `CREATE TABLE IF NOT EXISTS` na primeira vez que a tabela for usada,
   * para as tabelas novas não dependerem de um script SQL manual.
   */
  protected garantirTabela(sqlCriacao: string): Promise<void> {
    return Repositorio.umaVez(sqlCriacao, async () => {
      await this.pool.query(sqlCriacao);
    });
  }

  /**
   * Acrescenta uma coluna nova numa tabela que já existia antes dela (ex: o troco
   * nas vendas). O MySQL não tem "ADD COLUMN IF NOT EXISTS", então confere antes.
   */
  protected garantirColuna(tabela: string, coluna: string, definicao: string): Promise<void> {
    return Repositorio.umaVez(`coluna:${tabela}.${coluna}`, async () => {
      const [linhas] = await this.pool.execute<RowDataPacket[]>(
        `SELECT 1 FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [tabela, coluna]
      );
      if (linhas.length === 0) {
        await this.pool.query(`ALTER TABLE \`${tabela}\` ADD COLUMN \`${coluna}\` ${definicao}`);
      }
    });
  }

  /** Roda `acao` uma vez por execução; se falhar, tenta de novo na próxima chamada. */
  private static umaVez(chave: string, acao: () => Promise<void>): Promise<void> {
    let pronta = Repositorio.tabelasProntas.get(chave);
    if (!pronta) {
      pronta = acao().catch((erro) => {
        Repositorio.tabelasProntas.delete(chave);
        throw erro;
      });
      Repositorio.tabelasProntas.set(chave, pronta);
    }
    return pronta;
  }
}
