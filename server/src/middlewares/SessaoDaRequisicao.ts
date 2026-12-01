import { Response } from "express";
import { Usuario } from "../module/Usuario";

/**
 * Quem fez a requisição, como o AutenticacaoMiddleware deixou em `res.locals`.
 * Só existe nas rotas protegidas (depois de `verificar`).
 */
export class SessaoDaRequisicao {
  public static guardar(res: Response, usuario: Usuario): void {
    res.locals.usuario = usuario;
  }

  public static usuario(res: Response): Usuario {
    return res.locals.usuario as Usuario;
  }
}
