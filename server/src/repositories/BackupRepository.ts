import { RowDataPacket } from "mysql2/promise";
import { Repositorio } from "./Repositorio";

/**
 * Gera uma cópia completa do banco em SQL (estrutura + dados de todas as tabelas),
 * sem depender do programa mysqldump. O arquivo pode ser restaurado com:
 *   mysql -u root -p gestaofinanceiro < gestaofinanceiro-AAAA-MM-DD-HHMM.sql
 */
export class BackupRepository extends Repositorio {
  /** Linhas por INSERT: arquivos menores e restauração rápida, sem estourar o limite do MySQL. */
  private static readonly LINHAS_POR_INSERT = 200;

  public async gerarSql(geradoEm: Date = new Date()): Promise<string> {
    const [tabelas] = await this.pool.query<RowDataPacket[]>("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
    const nomes = tabelas.map((linha) => String(Object.values(linha)[0])).sort();

    const partes: string[] = [
      "-- Backup do Sistema de Gestão Financeira",
      `-- Gerado em ${geradoEm.toISOString()}`,
      "-- ATENÇÃO: restaurar este arquivo SUBSTITUI as tabelas do banco pelos dados abaixo.",
      "",
      "SET NAMES utf8mb4;",
      "SET FOREIGN_KEY_CHECKS = 0;",
      "",
    ];

    for (const tabela of nomes) {
      partes.push(...(await this.tabelaEmSql(tabela)));
    }

    partes.push("SET FOREIGN_KEY_CHECKS = 1;", "");
    return partes.join("\n");
  }

  private async tabelaEmSql(tabela: string): Promise<string[]> {
    const nome = this.pool.escapeId(tabela);
    const [criacao] = await this.pool.query<RowDataPacket[]>(`SHOW CREATE TABLE ${nome}`);
    const [linhas] = await this.pool.query<RowDataPacket[]>(`SELECT * FROM ${nome}`);

    const partes = [
      `-- Tabela ${tabela}: ${linhas.length} ${linhas.length === 1 ? "linha" : "linhas"}`,
      `DROP TABLE IF EXISTS ${nome};`,
      `${criacao[0]["Create Table"]};`,
    ];

    if (linhas.length > 0) {
      const colunas = Object.keys(linhas[0]).map((coluna) => this.pool.escapeId(coluna)).join(", ");
      for (let i = 0; i < linhas.length; i += BackupRepository.LINHAS_POR_INSERT) {
        const lote = linhas.slice(i, i + BackupRepository.LINHAS_POR_INSERT);
        const valores = lote.map((linha) => `(${Object.values(linha).map((v) => this.pool.escape(v)).join(", ")})`);
        partes.push(`INSERT INTO ${nome} (${colunas}) VALUES\n${valores.join(",\n")};`);
      }
    }
    partes.push("");
    return partes;
  }
}
