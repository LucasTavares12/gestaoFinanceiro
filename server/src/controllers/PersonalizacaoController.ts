import { Request, Response } from "express";
import { PersonalizacaoService } from "../services/PersonalizacaoService";
import { Controlador } from "./Controlador";

/** Rotas da identidade visual (logo e cores): leitura pública, alteração só pelo master. */
export class PersonalizacaoController extends Controlador {
  constructor(private readonly servico = new PersonalizacaoService()) {
    super();
  }

  public async buscar(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.buscar());
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async salvar(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.salvar(req.body ?? {}));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }
}
