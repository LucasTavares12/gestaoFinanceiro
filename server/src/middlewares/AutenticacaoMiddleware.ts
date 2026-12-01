import { Request, Response, NextFunction } from "express";
import { AutenticacaoService } from "../services/AutenticacaoService";
import { SessaoDaRequisicao } from "./SessaoDaRequisicao";

/**
 * Protege as rotas do painel: só deixa a requisição seguir se vier com um token
 * válido no cabeçalho "Authorization: Bearer <token>" de uma conta que ainda existe.
 */
export class AutenticacaoMiddleware {
  constructor(private readonly servico: AutenticacaoService) {}

  public async verificar(req: Request, res: Response, next: NextFunction): Promise<void> {
    const cabecalho = req.headers.authorization ?? "";
    const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice("Bearer ".length) : "";

    try {
      const usuario = token ? await this.servico.usuarioDaSessao(token) : null;
      if (!usuario) {
        res.status(401).json({ erro: "Faça login para continuar." });
        return;
      }
      SessaoDaRequisicao.guardar(res, usuario);
      next();
    } catch (erro) {
      next(erro);
    }
  }

  /** Depois de `verificar`: só deixa passar contas com acesso total (master). */
  public exigirAcessoTotal(req: Request, res: Response, next: NextFunction): void {
    if (!SessaoDaRequisicao.usuario(res).getPerfil().temAcessoTotal()) {
      res.status(403).json({ erro: "Só a conta master pode fazer isso." });
      return;
    }
    next();
  }
}
