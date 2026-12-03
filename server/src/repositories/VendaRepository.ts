import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { DataDaVenda } from "../module/DataDaVenda";
import { FormaDePagamento } from "../module/FormaDePagamento";
import { PagamentoNoCredito } from "../module/PagamentoNoCredito";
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
  cartao_bandeira: string | null;
  cartao_parcelas: number | null;
  cartao_valor_cobrado: number | null;
  criado_em: Date;
}

/**
 * Leitura e gravação das vendas (tabela "vendas"), com o troco nas colunas troco_valor/troco_forma
 * e o parcelamento no crédito em cartao_bandeira/cartao_parcelas/cartao_valor_cobrado.
 */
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
      cartao_bandeira enum('VISA','MASTERCARD','ELO','HIPERCARD','AMEX') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      cartao_parcelas tinyint DEFAULT NULL,
      cartao_valor_cobrado decimal(10,2) DEFAULT NULL,
      criado_em timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_vendas_data (data_venda)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

  private static readonly COLUNAS =
    "id, data_venda, valor, forma_pagamento, observacao, troco_valor, troco_forma, " +
    "cartao_bandeira, cartao_parcelas, cartao_valor_cobrado, criado_em";

  /** Tabela criada + colunas do troco e do crédito (para bancos criados antes delas existirem). */
  private async preparar(): Promise<void> {
    await this.garantirTabela(VendaRepository.CRIAR_TABELA);
    await this.garantirColuna("vendas", "troco_valor", "decimal(10,2) DEFAULT NULL AFTER observacao");
    await this.garantirColuna(
      "vendas",
      "troco_forma",
      "enum('DINHEIRO','PIX') COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER troco_valor"
    );
    await this.garantirColuna(
      "vendas",
      "cartao_bandeira",
      "enum('VISA','MASTERCARD','ELO','HIPERCARD','AMEX') COLLATE utf8mb4_unicode_ci DEFAULT NULL AFTER troco_forma"
    );
    await this.garantirColuna("vendas", "cartao_parcelas", "tinyint DEFAULT NULL AFTER cartao_bandeira");
    await this.garantirColuna("vendas", "cartao_valor_cobrado", "decimal(10,2) DEFAULT NULL AFTER cartao_parcelas");
  }

  public async salvar(venda: Venda): Promise<Venda> {
    await this.preparar();
    const [resultado] = await this.pool.execute<ResultSetHeader>(
      `INSERT INTO vendas (data_venda, valor, forma_pagamento, observacao, troco_valor, troco_forma,
                           cartao_bandeira, cartao_parcelas, cartao_valor_cobrado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        venda.getData().toString(),
        venda.getValor(),
        venda.getForma().getCodigo(),
        venda.getObservacao(),
        ...VendaRepository.colunasDoTroco(venda),
        ...VendaRepository.colunasDoCredito(venda),
      ]
    );
    return (await this.buscarPorId(resultado.insertId)) as Venda;
  }

  public async atualizar(venda: Venda): Promise<void> {
    await this.preparar();
    await this.pool.execute(
      `UPDATE vendas SET valor = ?, forma_pagamento = ?, observacao = ?, troco_valor = ?, troco_forma = ?,
                         cartao_bandeira = ?, cartao_parcelas = ?, cartao_valor_cobrado = ?
       WHERE id = ?`,
      [
        venda.getValor(),
        venda.getForma().getCodigo(),
        venda.getObservacao(),
        ...VendaRepository.colunasDoTroco(venda),
        ...VendaRepository.colunasDoCredito(venda),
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

  private static colunasDoCredito(venda: Venda): [string | null, number | null, number | null] {
    const credito = venda.getCredito();
    return credito
      ? [credito.getBandeira().getCodigo(), credito.getParcelas(), credito.getValorCobrado()]
      : [null, null, null];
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
      credito:
        linha.cartao_bandeira !== null && linha.cartao_parcelas !== null && linha.cartao_valor_cobrado !== null
          ? PagamentoNoCredito.restaurar(
              linha.cartao_bandeira,
              Number(linha.cartao_parcelas),
              Number(linha.cartao_valor_cobrado)
            )
          : null,
      criadoEm: linha.criado_em,
    });
  }
}
