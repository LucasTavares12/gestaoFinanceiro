import { Request, Response } from "express";
import { SessaoDaRequisicao } from "../middlewares/SessaoDaRequisicao";
import { UsuarioService } from "../services/UsuarioService";
import { Controlador } from "./Controlador";

/** Rotas de gestão das contas de acesso (só master). */
export class UsuarioController extends Controlador {
  constructor(private readonly servico = new UsuarioService()) {
    super();
  }

  public async listar(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.listar());
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async criar(req: Request, res: Response): Promise<void> {
    try {
      res.status(201).json(await this.servico.criar(req.body ?? {}));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async redefinirSenha(req: Request, res: Response): Promise<void> {
    try {
      const id = this.lerId(req.params.id, "Usuário inválido.");
      await this.servico.redefinirSenha(id, (req.body ?? {}).senha);
      res.status(204).end();
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async excluir(req: Request, res: Response): Promise<void> {
    try {
      const id = this.lerId(req.params.id, "Usuário inválido.");
      await this.servico.excluir(id, SessaoDaRequisicao.usuario(res));
      res.status(204).end();
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }
}
