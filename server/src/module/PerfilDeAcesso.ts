import { ErroDeValidacao } from "../erros/ErroDeValidacao";

export type CodigoPerfil = "MASTER" | "GERENTE";

/**
 * Nível de acesso de uma conta que entra no sistema com e-mail e senha.
 *  - MASTER: acesso a tudo (relatórios, dashboard, corrigir e apagar vendas, usuários).
 *  - GERENTE: vê o dashboard e os relatórios, mas não altera vendas nem gerencia contas.
 * Os funcionários do balcão não têm conta: lançam vendas na tela inicial, sem login.
 */
export class PerfilDeAcesso {
  public static readonly MASTER = new PerfilDeAcesso("MASTER", "Master", true);
  public static readonly GERENTE = new PerfilDeAcesso("GERENTE", "Gerente", false);

  private static readonly TODOS: readonly PerfilDeAcesso[] = [PerfilDeAcesso.MASTER, PerfilDeAcesso.GERENTE];

  private constructor(
    private readonly codigo: CodigoPerfil,
    private readonly nome: string,
    private readonly acessoTotal: boolean
  ) {}

  public static deCodigo(codigo: unknown): PerfilDeAcesso {
    const perfil = PerfilDeAcesso.TODOS.find((p) => p.codigo === codigo);
    if (!perfil) {
      throw new ErroDeValidacao("Nível de acesso inválido. Escolha Master ou Gerente.");
    }
    return perfil;
  }

  public getCodigo(): CodigoPerfil {
    return this.codigo;
  }

  public getNome(): string {
    return this.nome;
  }

  /** Pode corrigir e apagar vendas e gerenciar as contas de acesso. */
  public temAcessoTotal(): boolean {
    return this.acessoTotal;
  }
}
