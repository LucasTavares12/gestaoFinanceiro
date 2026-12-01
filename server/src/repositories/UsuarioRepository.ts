import { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { PerfilDeAcesso } from "../module/PerfilDeAcesso";
import { Usuario } from "../module/Usuario";
import { Repositorio } from "./Repositorio";

interface LinhaUsuario extends RowDataPacket {
  id: number;
  nome: string;
  email: string;
  senha_hash: string;
  perfil: string;
  criado_em: Date;
}

/** Leitura e gravação das contas de acesso (tabela "usuarios"). */
export class UsuarioRepository extends Repositorio {
  private static readonly CRIAR_TABELA = `
    CREATE TABLE IF NOT EXISTS usuarios (
      id int NOT NULL AUTO_INCREMENT,
      nome varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
      email varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
      senha_hash varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
      perfil enum('MASTER','GERENTE') COLLATE utf8mb4_unicode_ci NOT NULL,
      criado_em timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uk_usuarios_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

  private static readonly COLUNAS = "id, nome, email, senha_hash, perfil, criado_em";

  public async salvar(usuario: Usuario): Promise<Usuario> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    const [resultado] = await this.pool.execute<ResultSetHeader>(
      "INSERT INTO usuarios (nome, email, senha_hash, perfil) VALUES (?, ?, ?, ?)",
      [usuario.getNome(), usuario.getEmail(), usuario.getSenhaHash(), usuario.getPerfil().getCodigo()]
    );
    return (await this.buscarPorId(resultado.insertId)) as Usuario;
  }

  public async atualizarSenha(usuario: Usuario): Promise<void> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    await this.pool.execute("UPDATE usuarios SET senha_hash = ? WHERE id = ?", [
      usuario.getSenhaHash(),
      usuario.getId(),
    ]);
  }

  public async excluir(id: number): Promise<void> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    await this.pool.execute("DELETE FROM usuarios WHERE id = ?", [id]);
  }

  public async buscarPorId(id: number): Promise<Usuario | null> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    const [linhas] = await this.pool.execute<LinhaUsuario[]>(
      `SELECT ${UsuarioRepository.COLUNAS} FROM usuarios WHERE id = ?`,
      [id]
    );
    return linhas[0] ? UsuarioRepository.paraUsuario(linhas[0]) : null;
  }

  public async buscarPorEmail(email: string): Promise<Usuario | null> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    const [linhas] = await this.pool.execute<LinhaUsuario[]>(
      `SELECT ${UsuarioRepository.COLUNAS} FROM usuarios WHERE email = ?`,
      [email]
    );
    return linhas[0] ? UsuarioRepository.paraUsuario(linhas[0]) : null;
  }

  public async listar(): Promise<Usuario[]> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    const [linhas] = await this.pool.query<LinhaUsuario[]>(
      `SELECT ${UsuarioRepository.COLUNAS} FROM usuarios ORDER BY nome`
    );
    return linhas.map(UsuarioRepository.paraUsuario);
  }

  public async contar(): Promise<number> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    const [linhas] = await this.pool.query<RowDataPacket[]>("SELECT COUNT(*) AS total FROM usuarios");
    return Number(linhas[0].total);
  }

  public async contarMasters(): Promise<number> {
    await this.garantirTabela(UsuarioRepository.CRIAR_TABELA);
    const [linhas] = await this.pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM usuarios WHERE perfil = 'MASTER'"
    );
    return Number(linhas[0].total);
  }

  private static paraUsuario(linha: LinhaUsuario): Usuario {
    return Usuario.restaurar({
      id: linha.id,
      nome: linha.nome,
      email: linha.email,
      senhaHash: linha.senha_hash,
      perfil: PerfilDeAcesso.deCodigo(linha.perfil),
      criadoEm: linha.criado_em,
    });
  }
}
