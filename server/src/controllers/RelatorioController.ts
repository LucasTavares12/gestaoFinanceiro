import { Request, Response } from "express";
import { DataDaVenda } from "../module/DataDaVenda";
import { MesReferencia } from "../module/MesReferencia";
import { RelatorioService } from "../services/RelatorioService";
import { Controlador } from "./Controlador";

/** Rotas dos relatórios: diário, mensal e o resumo do dashboard. */
export class RelatorioController extends Controlador {
  constructor(private readonly servico = new RelatorioService()) {
    super();
  }

  /** GET /relatorios/diario?data=AAAA-MM-DD (sem data: hoje). */
  public async diario(req: Request, res: Response): Promise<void> {
    try {
      const data = req.query.data ? DataDaVenda.de(req.query.data) : DataDaVenda.hoje();
      res.json(await this.servico.diario(data));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  /** GET /relatorios/mensal?mes=AAAA-MM (sem mês: o atual). */
  public async mensal(req: Request, res: Response): Promise<void> {
    try {
      const mes = req.query.mes ? MesReferencia.de(req.query.mes) : MesReferencia.atual();
      res.json(await this.servico.mensal(mes));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async dashboard(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.dashboard());
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }
}
