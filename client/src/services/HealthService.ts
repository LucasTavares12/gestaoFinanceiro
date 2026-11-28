import { ApiClient } from "./ApiClient";

/** Confere se a API e o banco de dados estão no ar (rota /health/db do server). */
export class HealthService extends ApiClient {
  /** true = banco conectado; false = API no ar, mas sem banco. Lança erro se a API estiver fora. */
  public async verificarBanco(): Promise<boolean> {
    try {
      await this.get<{ status: string }>("/health/db");
      return true;
    } catch (erro) {
      if (erro instanceof TypeError) {
        throw erro; // fetch falhou: servidor fora do ar
      }
      return false;
    }
  }
}
