import { ApiClient } from "./ApiClient";
import type { NovaVendaDTO, VendaDTO } from "./types";

export class VendaService extends ApiClient {
  /** Lançamento do balcão (não precisa de login). */
  public registrar(venda: NovaVendaDTO): Promise<VendaDTO> {
    return this.post<VendaDTO>("/vendas", venda);
  }

  public corrigir(id: number, venda: NovaVendaDTO): Promise<VendaDTO> {
    return this.put<VendaDTO>(`/vendas/${id}`, venda);
  }

  public apagar(id: number): Promise<void> {
    return this.excluir(`/vendas/${id}`);
  }
}
