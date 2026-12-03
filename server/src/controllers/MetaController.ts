import { Request, Response } from "express";
import { MesReferencia } from "../module/MesReferencia";
import { MetaService } from "../services/MetaService";
import { Controlador } from "./Controlador";

/** PUT /metas/:mes { valor } e DELETE /metas/:mes (só master). */
export class MetaController extends Controlador {
  constructor(private readonly servico = new MetaService()) {
    super();
  }

  public async definir(req: Request, res: Response): Promise<void> {
    try {
      const meta = await this.servico.definir(MesReferencia.de(req.params.mes), (req.body ?? {}).valor);
      res.json({ mes: meta.getMes().toString(), valor: meta.getValor() });
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async remover(req: Request, res: Response): Promise<void> {
    try {
      await this.servico.remover(MesReferencia.de(req.params.mes));
      res.status(204).end();
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }
}
