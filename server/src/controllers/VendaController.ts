import { Request, Response } from "express";
import { DataDaVenda } from "../module/DataDaVenda";
import { VendaService } from "../services/VendaService";
import { Controlador } from "./Controlador";

/** Rotas das vendas: lançar (público, tela do balcão), listar, corrigir e apagar (painel). */
export class VendaController extends Controlador {
  constructor(private readonly servico = new VendaService()) {
    super();
  }

  public async registrar(req: Request, res: Response): Promise<void> {
    try {
      const { venda, desfazer } = await this.servico.registrar(req.body ?? {});
      res.status(201).json({ ...venda.toJSON(), desfazer });
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  /** GET /vendas?data=AAAA-MM-DD (sem data: hoje). */
  public async listar(req: Request, res: Response): Promise<void> {
    try {
      const data = req.query.data ? DataDaVenda.de(req.query.data) : DataDaVenda.hoje();
      res.json(await this.servico.listarDoDia(data));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  /** GET /vendas/historico: últimos 30 dias, mais recentes primeiro. */
  public async historico(req: Request, res: Response): Promise<void> {
    try {
      res.json(await this.servico.historico());
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  /** POST /vendas/:id/desfazer { codigo } — balcão, sem login, só com o código da venda. */
  public async desfazer(req: Request, res: Response): Promise<void> {
    try {
      const id = this.lerId(req.params.id, "Venda inválida.");
      await this.servico.desfazer(id, (req.body ?? {}).codigo);
      res.status(204).end();
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async corrigir(req: Request, res: Response): Promise<void> {
    try {
      const id = this.lerId(req.params.id, "Venda inválida.");
      res.json(await this.servico.corrigir(id, req.body ?? {}));
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async excluir(req: Request, res: Response): Promise<void> {
    try {
      await this.servico.excluir(this.lerId(req.params.id, "Venda inválida."));
      res.status(204).end();
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }
}
