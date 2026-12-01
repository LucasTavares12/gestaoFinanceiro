import { ErroNaoEncontrado } from "../erros/ErroNaoEncontrado";
import { DataDaVenda } from "../module/DataDaVenda";
import { Venda } from "../module/Venda";
import { VendaRepository } from "../repositories/VendaRepository";

export interface DadosDeVendaRecebidos {
  valor: unknown;
  formaPagamento: unknown;
  observacao?: unknown;
  /** `null` (sem troco) ou `{ valor, forma }` — só em venda paga em dinheiro. */
  troco?: unknown;
}

/** Casos de uso das vendas: lançar (balcão), listar, corrigir e apagar (master). */
export class VendaService {
  constructor(private readonly repositorio = new VendaRepository()) {}

  /** O funcionário lança a venda; ela entra sempre no dia de hoje da loja. */
  public registrar(dados: DadosDeVendaRecebidos): Promise<Venda> {
    const venda = Venda.nova(dados.valor, dados.formaPagamento, dados.observacao, undefined, dados.troco);
    return this.repositorio.salvar(venda);
  }

  public listarDoDia(data: DataDaVenda): Promise<Venda[]> {
    return this.repositorio.listarDoPeriodo(data.toString(), data.toString());
  }

  public async corrigir(id: number, dados: DadosDeVendaRecebidos): Promise<Venda> {
    const venda = await this.buscar(id);
    venda.corrigir(dados.valor, dados.formaPagamento, dados.observacao, dados.troco);
    await this.repositorio.atualizar(venda);
    return venda;
  }

  public async excluir(id: number): Promise<void> {
    if (!(await this.repositorio.excluir(id))) {
      throw new ErroNaoEncontrado("Venda não encontrada.");
    }
  }

  private async buscar(id: number): Promise<Venda> {
    const venda = await this.repositorio.buscarPorId(id);
    if (!venda) {
      throw new ErroNaoEncontrado("Venda não encontrada.");
    }
    return venda;
  }
}
