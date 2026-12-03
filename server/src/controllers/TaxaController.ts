import { Request, Response } from "express";
import { TaxaService } from "../services/TaxaService";
import { Controlador } from "./Controlador";

/**
 * GET /taxas-cartao (público: o balcão simula as parcelas) e, só master,
 * PUT /taxas-cartao { bandeiras } e PUT /taxas-cartao/simulacao { ativa }.
 * Todas respondem com a configuração atualizada.
 */
export class TaxaController extends Controlador {
  constructor(private readonly servico = new TaxaService()) {
    super();
  }

  public async buscar(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.buscar());
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async salvarTaxas(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.salvarTaxas(req.body ?? {}));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async definirSimulacao(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.definirSimulacao((req.body ?? {}).ativa));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }
}
