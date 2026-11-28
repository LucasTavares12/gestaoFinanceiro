import { ErroDaAplicacao } from "./ErroDaAplicacao";

/** O que foi pedido não existe (ex: uma venda que já foi apagada). */
export class ErroNaoEncontrado extends ErroDaAplicacao {
  public readonly status = 404;
}
