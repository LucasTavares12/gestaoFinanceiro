import { ErroDaAplicacao } from "./ErroDaAplicacao";

/** Dado inválido enviado pela tela (ex: valor da venda negativo, data inexistente). */
export class ErroDeValidacao extends ErroDaAplicacao {
  public readonly status = 400;
}
