import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { DataDaVenda } from "../module/DataDaVenda";
import { FormaDePagamento } from "../module/FormaDePagamento";
import { Troco } from "../module/Troco";
import { Venda } from "../module/Venda";
import { Repositorio } from "./Repositorio";

interface LinhaVenda extends RowDataPacket {
  id: number;
  data_venda: string;
  valor: number;
  forma_pagamento: string;
  observacao: string | null;
  troco_valor: number | null;
  troco_forma: string | null;
  criado_em: Date;
}

/** Leitura e gravação das vendas (tabela "vendas"), com o troco nas colunas troco_valor/troco_forma. */
export class VendaRepository extends Repositorio {
  private static readonly CRIAR_TABELA = `
    CREATE TABLE IF NOT EXISTS vendas (
      id int NOT NULL AUTO_INCREMENT,
      data_venda date NOT NULL,
      valor decimal(10,2) NOT NULL,
      forma_pagamento enum('DINHEIRO','PIX','CARTAO_DEBITO','CARTAO_CREDITO') COLLATE utf8mb4_unicode_ci NOT NULL,
      observacao varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      troco_valor decimal(10,2) DEFAULT NULL,
      troco_forma enum('DINHEIRO','PIX') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      criado_em timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_vendas_data (data_venda)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

  private static readonly COLUNAS =
    "id, data_venda, valor, forma_pagamento, observacao, troco_valor, troco_forma, criado_em";

  /** Tabela criada + colunas do troco (para bancos criados antes do troco existir). */
  private async preparar(): Promise<void> {
    await this.garantirTabela(VendaRepository.CRIAR_TABELA);
    await this.garantirColuna("vendas", "troco_valor", "decimal(10,2) DEFAULT NULL AFTER observacao");
    await this.garantirColuna(
      "vendas",
      "troco_forma",
      "enum('DINHEIRO','PIX') COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER troco_valor"
    );
  }

  public async salvar(venda: Venda): Promise<Venda> {
    await this.preparar();
    const [resultado] = await this.pool.execute<ResultSetHeader>(
      `INSERT INTO vendas (data_venda, valor, forma_pagamento, observacao, troco_valor, troco_forma)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        venda.getData().toString(),
        venda.getValor(),
        venda.getForma().getCodigo(),
        venda.getObservacao(),
        ...VendaRepository.colunasDoTroco(venda),
      ]
    );
    return (await this.buscarPorId(resultado.insertId)) as Venda;
  }

  public async atualizar(venda: Venda): Promise<void> {
    await this.preparar();
    await this.pool.execute(
      `UPDATE vendas SET valor = ?, forma_pagamento = ?, observacao = ?, troco_valor = ?, troco_forma = ?
       WHERE id = ?`,
      [
        venda.getValor(),
        venda.getForma().getCodigo(),
        venda.getObservacao(),
        ...VendaRepository.colunasDoTroco(venda),
        venda.getId(),
      ]
    );
  }

  /** true se apagou; false se a venda não existia. */
  public async excluir(id: number): Promise<boolean> {
    await this.preparar();
    const [resultado] = await this.pool.execute<ResultSetHeader>("DELETE FROM vendas WHERE id = ?", [id]);
    return resultado.affectedRows > 0;
  }

  public async buscarPorId(id: number): Promise<Venda | null> {
    await this.preparar();
    const [linhas] = await this.pool.execute<LinhaVenda[]>(
      `SELECT ${VendaRepository.COLUNAS} FROM vendas WHERE id = ?`,
      [id]
    );
    return linhas[0] ? VendaRepository.paraVenda(linhas[0]) : null;
  }

  /** Vendas de um período (datas inclusivas), em ordem de lançamento. */
  public async listarDoPeriodo(inicio: string, fim: string): Promise<Venda[]> {
    await this.preparar();
    const [linhas] = await this.pool.execute<LinhaVenda[]>(
      `SELECT ${VendaRepository.COLUNAS} FROM vendas
       WHERE data_venda BETWEEN ? AND ?
       ORDER BY data_venda, criado_em, id`,
      [inicio, fim]
    );
    return linhas.map(VendaRepository.paraVenda);
  }

  private static colunasDoTroco(venda: Venda): [number | null, string | null] {
    const troco = venda.getTroco();
    return troco ? [troco.getValor(), troco.getForma().getCodigo()] : [null, null];
  }

  private static paraVenda(linha: LinhaVenda): Venda {
    return Venda.restaurar({
      id: linha.id,
      data: DataDaVenda.de(linha.data_venda),
      valor: Number(linha.valor),
      forma: FormaDePagamento.deCodigo(linha.forma_pagamento),
      observacao: linha.observacao,
      troco:
        linha.troco_valor !== null && linha.troco_forma !== null
          ? Troco.criar(Number(linha.troco_valor), linha.troco_forma)
          : null,
      criadoEm: linha.criado_em,
    });
  }
}
