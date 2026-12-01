import { ApiClient } from "./ApiClient";
import { SessaoUsuario } from "./SessaoUsuario";

export class AutenticacaoService extends ApiClient {
  public async entrar(email: string, senha: string): Promise<void> {
    const { token } = await this.post<{ token: string }>("/login", { email, senha });
    SessaoUsuario.salvar(token);
  }

  /** true enquanto o sistema ainda não tem nenhuma conta (primeiro acesso). */
  public async precisaDeConfiguracaoInicial(): Promise<boolean> {
    const { necessaria } = await this.get<{ necessaria: boolean }>("/configuracao-inicial");
    return necessaria;
  }

  /** Cria a primeira conta (master) e já entra com ela. */
  public async criarMasterInicial(nome: string, email: string, senha: string): Promise<void> {
    const { token } = await this.post<{ token: string }>("/configuracao-inicial", { nome, email, senha });
    SessaoUsuario.salvar(token);
  }

  public sair(): void {
    SessaoUsuario.encerrar();
  }
}
