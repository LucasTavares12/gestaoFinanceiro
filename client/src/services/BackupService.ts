import { ApiClient } from "./ApiClient";
import { Download } from "./Download";

/** Baixa uma cópia completa do banco (só master), para guardar fora do servidor. */
export class BackupService extends ApiClient {
  public async baixarAgora(): Promise<string> {
    const { arquivo, nome } = await this.baixar("/backup");
    Download.salvar(arquivo, nome);
    return nome;
  }
}
