import { ErroDaAplicacao } from "./ErroDaAplicacao";

/** A ação não combina com o estado atual (ex: lançar venda num dia com o caixa já fechado). */
export class ErroDeConflito extends ErroDaAplicacao {
  public readonly status = 409;
}
