import { ErroDaAplicacao } from "./ErroDaAplicacao";

/** Está logado, mas o nível de acesso da conta não permite a ação (ex: gerente apagando venda). */
export class ErroDeAcesso extends ErroDaAplicacao {
  public readonly status = 403;
}
