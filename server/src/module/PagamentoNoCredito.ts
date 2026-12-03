import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { BandeiraDoCartao } from "./BandeiraDoCartao";
import { TabelaDeTaxas } from "./TabelaDeTaxas";

/**
 * Como o cliente parcelou uma venda no cartão de crédito: bandeira, número de parcelas
 * e quanto foi cobrado na maquininha (o valor da venda + a taxa repassada).
 *
 * O valor da venda continua sendo o valor dos produtos: é ele que entra nos totais.
 * O valor cobrado só fica registrado para o painel mostrar como foi a cobrança.
 */
export class PagamentoNoCredito {
  private constructor(
    private readonly bandeira: BandeiraDoCartao,
    private readonly parcelas: number,
    private readonly valorCobrado: number
  ) {}

  /**
   * Lê o que veio da tela (`null`/vazio = não informado; senão `{ bandeira, parcelas }`)
   * e calcula o valor cobrado com as taxas atuais.
   */
  public static deDados(dados: unknown, valorDaVenda: number, taxas: TabelaDeTaxas): PagamentoNoCredito | null {
    if (dados === undefined || dados === null || dados === "") {
      return null;
    }
    if (typeof dados !== "object") {
      throw new ErroDeValidacao("Parcelamento inválido.");
    }
    const { bandeira, parcelas } = dados as { bandeira?: unknown; parcelas?: unknown };
    const bandeiraValida = BandeiraDoCartao.deCodigo(bandeira);
    const parcelasValidas = TabelaDeTaxas.validarParcelas(parcelas);
    const opcao = taxas.opcao(valorDaVenda, bandeiraValida, parcelasValidas);
    return new PagamentoNoCredito(bandeiraValida, parcelasValidas, opcao.valorCobrado);
  }

  /** Parcelamento que já estava gravado no banco. */
  public static restaurar(bandeira: unknown, parcelas: number, valorCobrado: number): PagamentoNoCredito {
    return new PagamentoNoCredito(BandeiraDoCartao.deCodigo(bandeira), parcelas, valorCobrado);
  }

  public getBandeira(): BandeiraDoCartao {
    return this.bandeira;
  }

  public getParcelas(): number {
    return this.parcelas;
  }

  public getValorCobrado(): number {
    return this.valorCobrado;
  }

  /** Mesma bandeira e mesmo número de parcelas. */
  public mesmaEscolha(outro: PagamentoNoCredito): boolean {
    return this.bandeira === outro.bandeira && this.parcelas === outro.parcelas;
  }

  public toJSON() {
    const cobradoCentavos = Math.round(this.valorCobrado * 100);
    return {
      bandeira: this.bandeira.getCodigo(),
      bandeiraNome: this.bandeira.getNome(),
      parcelas: this.parcelas,
      valorCobrado: this.valorCobrado,
      valorParcela: Math.round(cobradoCentavos / this.parcelas) / 100,
    };
  }
}
