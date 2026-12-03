import { Request, Response } from "express";
import { BackupService } from "../services/BackupService";
import { Controlador } from "./Controlador";

/** Download do backup pelo painel (só master): cópia do banco gerada na hora. */
export class BackupController extends Controlador {
  constructor(private readonly servico = new BackupService()) {
    super();
  }

  public async baixar(req: Request, res: Response): Promise<void> {
    try {
      const { nome, sql } = await this.servico.gerar();
      res.attachment(nome).type("application/sql").send(sql);
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }
}
