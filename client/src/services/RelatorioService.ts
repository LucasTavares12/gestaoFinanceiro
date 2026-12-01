import { ApiClient } from "./ApiClient";
import type { DashboardDTO, RelatorioDiarioDTO, RelatorioMensalDTO } from "./types";

export class RelatorioService extends ApiClient {
  public dashboard(): Promise<DashboardDTO> {
    return this.get<DashboardDTO>("/relatorios/dashboard");
  }

  /** `data` no formato AAAA-MM-DD. */
  public diario(data: string): Promise<RelatorioDiarioDTO> {
    return this.get<RelatorioDiarioDTO>(`/relatorios/diario?data=${encodeURIComponent(data)}`);
  }

  /** `mes` no formato AAAA-MM. */
  public mensal(mes: string): Promise<RelatorioMensalDTO> {
    return this.get<RelatorioMensalDTO>(`/relatorios/mensal?mes=${encodeURIComponent(mes)}`);
  }
}
