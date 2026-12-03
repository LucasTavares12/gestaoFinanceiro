import { ErroDeConflito } from "../erros/ErroDeConflito";
import { ErroNaoEncontrado } from "../erros/ErroNaoEncontrado";
import { DataDaVenda } from "../module/DataDaVenda";
import { HistoricoDeVendas } from "../module/HistoricoDeVendas";
import { JanelaDeDesfazer } from "../module/JanelaDeDesfazer";
import { Venda } from "../module/Venda";
import { VendaRepository } from "../repositories/VendaRepository";
import { TaxaService } from "./TaxaService";

export interface DadosDeVendaRecebidos {
  valor: unknown;
  formaPagamento: unknown;
  observacao?: unknown;
  /** `null` (sem troco) ou `{ valor, forma }` — só em venda paga em dinheiro. */
  troco?: unknown;
  /** `null` ou `{ bandeira, parcelas }` — só no cartão de crédito. O valor cobrado é calculado aqui. */
  credito?: unknown;
}

/** Casos de uso das vendas: lançar (balcão), listar e histórico (painel), corrigir e apagar (master). */
export class VendaService {
  constructor(
    private readonly repositorio = new VendaRepository(),
    private readonly janelaDeDesfazer = new JanelaDeDesfazer(),
    private readonly taxas = new TaxaService()
  ) {}

  /**
   * O funcionário lança a venda; ela entra sempre no dia de hoje da loja.
   * Junto vem o código para desfazer (só quem lançou recebe), válido por 2 minutos.
   */
  public async registrar(dados: DadosDeVendaRecebidos): Promise<{ venda: Venda; desfazer: { codigo: string; ate: string } }> {
    const venda = Venda.nova(
      dados.valor,
      dados.formaPagamento,
      dados.observacao,
      undefined,
      dados.troco,
      dados.credito,
      (await this.taxas.buscar()).getTaxas()
    );
    const salva = await this.repositorio.salvar(venda);
    return { venda: salva, desfazer: this.janelaDeDesfazer.abrir(salva.getId() as number) };
  }

  /** Desfaz pelo balcão uma venda recém-lançada, com o código recebido ao registrar. */
  public async desfazer(id: number, codigo: unknown): Promise<void> {
    if (!this.janelaDeDesfazer.consumir(id, codigo)) {
      throw new ErroDeConflito(
        "Não dá mais para desfazer esta venda pelo balcão (o prazo de 2 minutos acabou). Peça ao responsável para corrigir no painel."
      );
    }
    await this.excluir(id);
  }

  public listarDoDia(data: DataDaVenda): Promise<Venda[]> {
    return this.repositorio.listarDoPeriodo(data.toString(), data.toString());
  }

  /** Vendas dos últimos 30 dias, para conferir e corrigir no painel. */
  public async historico(): Promise<HistoricoDeVendas> {
    const { inicio, fim } = HistoricoDeVendas.periodo();
    const vendas = await this.repositorio.listarDoPeriodo(inicio.toString(), fim.toString());
    return new HistoricoDeVendas(inicio, fim, vendas);
  }

  public async corrigir(id: number, dados: DadosDeVendaRecebidos): Promise<Venda> {
    const venda = await this.buscar(id);
    venda.corrigir(
      dados.valor,
      dados.formaPagamento,
      dados.observacao,
      dados.troco,
      dados.credito,
      (await this.taxas.buscar()).getTaxas()
    );
    await this.repositorio.atualizar(venda);
    this.janelaDeDesfazer.fechar(id); // corrigida pelo master: o balcão não desfaz mais
    return venda;
  }

  public async excluir(id: number): Promise<void> {
    this.janelaDeDesfazer.fechar(id);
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
