import { ApiClient } from "./ApiClient";

/** Meta de vendas do mês (só master altera). `mes` no formato AAAA-MM. */
export class MetaService extends ApiClient {
  public definir(mes: string, valor: number): Promise<{ mes: string; valor: number }> {
    return this.put(`/metas/${mes}`, { valor });
  }

  public remover(mes: string): Promise<void> {
    return this.excluir(`/metas/${mes}`);
  }
}
