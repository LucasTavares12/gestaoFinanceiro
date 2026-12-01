import { ErroDeConflito } from "../erros/ErroDeConflito";
import { ErroNaoEncontrado } from "../erros/ErroNaoEncontrado";
import { Usuario } from "../module/Usuario";
import { UsuarioRepository } from "../repositories/UsuarioRepository";

export interface DadosDeUsuarioRecebidos {
  nome: unknown;
  email: unknown;
  senha: unknown;
  perfil: unknown;
}

/** Gestão das contas de acesso (só o master usa). */
export class UsuarioService {
  constructor(private readonly repositorio = new UsuarioRepository()) {}

  public listar(): Promise<Usuario[]> {
    return this.repositorio.listar();
  }

  public async criar(dados: DadosDeUsuarioRecebidos): Promise<Usuario> {
    const novo = await Usuario.criar(dados.nome, dados.email, dados.senha, dados.perfil);
    if (await this.repositorio.buscarPorEmail(novo.getEmail())) {
      throw new ErroDeConflito("Já existe uma conta com este e-mail.");
    }
    return this.repositorio.salvar(novo);
  }

  public async redefinirSenha(id: number, novaSenha: unknown): Promise<void> {
    const usuario = await this.buscar(id);
    await usuario.redefinirSenha(novaSenha);
    await this.repositorio.atualizarSenha(usuario);
  }

  /** Não deixa apagar a própria conta nem o último master (o sistema ficaria sem administrador). */
  public async excluir(id: number, quemPediu: Usuario): Promise<void> {
    if (id === quemPediu.getId()) {
      throw new ErroDeConflito("Você não pode excluir a sua própria conta.");
    }
    const usuario = await this.buscar(id);
    if (usuario.getPerfil().temAcessoTotal() && (await this.repositorio.contarMasters()) <= 1) {
      throw new ErroDeConflito("O sistema precisa ter pelo menos uma conta master.");
    }
    await this.repositorio.excluir(id);
  }

  private async buscar(id: number): Promise<Usuario> {
    const usuario = await this.repositorio.buscarPorId(id);
    if (!usuario) {
      throw new ErroNaoEncontrado("Usuário não encontrado.");
    }
    return usuario;
  }
}
