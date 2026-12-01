import { ErroDaAplicacao } from "./ErroDaAplicacao";

/** E-mail ou senha errados, ou login expirado. */
export class ErroAutenticacao extends ErroDaAplicacao {
  public readonly status = 401;
}
