import { RowDataPacket } from "mysql2/promise";
import { MesReferencia } from "../module/MesReferencia";
import { MetaDoMes } from "../module/MetaDoMes";
import { Repositorio } from "./Repositorio";

interface LinhaMeta extends RowDataPacket {
  valor: number;
}

/** Metas de vendas por mês (tabela "metas", uma linha por mês AAAA-MM). */
export class MetaRepository extends Repositorio {
  private static readonly CRIAR_TABELA = `
    CREATE TABLE IF NOT EXISTS metas (
      mes char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
      valor decimal(12,2) NOT NULL,
      atualizado_em timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (mes)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

  public async buscar(mes: MesReferencia): Promise<MetaDoMes | null> {
    await this.garantirTabela(MetaRepository.CRIAR_TABELA);
    const [linhas] = await this.pool.execute<LinhaMeta[]>("SELECT valor FROM metas WHERE mes = ?", [mes.toString()]);
    return linhas[0] ? MetaDoMes.criar(mes, Number(linhas[0].valor)) : null;
  }

  public async salvar(meta: MetaDoMes): Promise<void> {
    await this.garantirTabela(MetaRepository.CRIAR_TABELA);
    await this.pool.execute(
      "INSERT INTO metas (mes, valor) VALUES (?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor)",
      [meta.getMes().toString(), meta.getValor()]
    );
  }

  public async excluir(mes: MesReferencia): Promise<void> {
    await this.garantirTabela(MetaRepository.CRIAR_TABELA);
    await this.pool.execute("DELETE FROM metas WHERE mes = ?", [mes.toString()]);
  }
}
