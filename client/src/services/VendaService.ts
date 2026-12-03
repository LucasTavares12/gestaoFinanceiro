import { ApiClient } from "./ApiClient";
import type { HistoricoDTO, NovaVendaDTO, VendaDTO } from "./types";

export class VendaService extends ApiClient {
  /** Lançamento do balcão (não precisa de login). */
  public registrar(venda: NovaVendaDTO): Promise<VendaDTO> {
    return this.post<VendaDTO>("/vendas", venda);
  }

  /** Vendas dos últimos 30 dias (master e gerente). */
  public historico(): Promise<HistoricoDTO> {
    return this.get<HistoricoDTO>("/vendas/historico");
  }

  /** Desfaz pelo balcão uma venda recém-registrada (precisa do código recebido ao registrar). */
  public desfazer(id: number, codigo: string): Promise<void> {
    return this.post<void>(`/vendas/${id}/desfazer`, { codigo });
  }

  public corrigir(id: number, venda: NovaVendaDTO): Promise<VendaDTO> {
    return this.put<VendaDTO>(`/vendas/${id}`, venda);
  }

  public apagar(id: number): Promise<void> {
    return this.excluir(`/vendas/${id}`);
  }
}
