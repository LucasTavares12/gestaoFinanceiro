import { RowDataPacket } from "mysql2/promise";
import { CorDoSistema } from "../module/CorDoSistema";
import { LogoDoSistema } from "../module/LogoDoSistema";
import { Personalizacao } from "../module/Personalizacao";
import { Repositorio } from "./Repositorio";

interface LinhaPersonalizacao extends RowDataPacket {
  cor_fundo: string;
  cor_texto: string;
  cor_destaque: string;
  logo: string | null;
}

/**
 * Identidade visual (tabela "personalizacao"). A tabela tem uma linha só (id = 1):
 * enquanto ninguém salvou nada, vale a personalização padrão (branco, preto e laranja).
 */
export class PersonalizacaoRepository extends Repositorio {
  private static readonly ID_UNICO = 1;

  private static readonly CRIAR_TABELA = `
    CREATE TABLE IF NOT EXISTS personalizacao (
      id tinyint NOT NULL,
      cor_fundo char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
      cor_texto char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
      cor_destaque char(7) COLLATE utf8mb4_unicode_ci NOT NULL,
      logo mediumtext COLLATE utf8mb4_unicode_ci DEFAULT NULL,
      atualizado_em timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

  public async buscar(): Promise<Personalizacao> {
    await this.garantirTabela(PersonalizacaoRepository.CRIAR_TABELA);
    const [linhas] = await this.pool.execute<LinhaPersonalizacao[]>(
      "SELECT cor_fundo, cor_texto, cor_destaque, logo FROM personalizacao WHERE id = ?",
      [PersonalizacaoRepository.ID_UNICO]
    );
    const linha = linhas[0];
    if (!linha) {
      return Personalizacao.padrao();
    }
    return Personalizacao.restaurar({
      corFundo: CorDoSistema.deHex(linha.cor_fundo),
      corTexto: CorDoSistema.deHex(linha.cor_texto),
      corDestaque: CorDoSistema.deHex(linha.cor_destaque),
      logo: linha.logo ? LogoDoSistema.deDataUrl(linha.logo) : null,
    });
  }

  /** Grava por cima da anterior (cria a linha na primeira vez). */
  public async salvar(personalizacao: Personalizacao): Promise<Personalizacao> {
    await this.garantirTabela(PersonalizacaoRepository.CRIAR_TABELA);
    await this.pool.execute(
      `INSERT INTO personalizacao (id, cor_fundo, cor_texto, cor_destaque, logo) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE cor_fundo = VALUES(cor_fundo), cor_texto = VALUES(cor_texto),
         cor_destaque = VALUES(cor_destaque), logo = VALUES(logo)`,
      [
        PersonalizacaoRepository.ID_UNICO,
        personalizacao.getCorFundo().getHex(),
        personalizacao.getCorTexto().getHex(),
        personalizacao.getCorDestaque().getHex(),
        personalizacao.getLogo()?.getDataUrl() ?? null,
      ]
    );
    return this.buscar();
  }
}
