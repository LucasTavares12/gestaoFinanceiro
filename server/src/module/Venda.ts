import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { DataDaVenda } from "./DataDaVenda";
import { FormaDePagamento } from "./FormaDePagamento";

export interface DadosDaVenda {
  id: number | null;
  data: DataDaVenda;
  valor: number;
  forma: FormaDePagamento;
  observacao: string | null;
  criadoEm: Date | null;
}

/**
 * Uma venda: cada linha do antigo caderno. Encapsula as regras do que é uma venda
 * válida (valor positivo, em centavos exatos, forma de pagamento conhecida), e só
 * deixa mudar os dados por `corrigir`, que confere tudo de novo.
 */
export class Venda {
  public static readonly VALOR_MAXIMO = 1_000_000;
  public static readonly TAMANHO_MAXIMO_OBSERVACAO = 255;

  private readonly id: number | null;
  private readonly data: DataDaVenda;
  private valor: number;
  private forma: FormaDePagamento;
  private observacao: string | null;
  private readonly criadoEm: Date | null;

  private constructor(dados: DadosDaVenda) {
    this.id = dados.id;
    this.data = dados.data;
    this.valor = dados.valor;
    this.forma = dados.forma;
    this.observacao = dados.observacao;
    this.criadoEm = dados.criadoEm;
  }

  /** Venda nova, lançada agora pela tela. Por padrão entra no dia de hoje. */
  public static nova(
    valor: unknown,
    forma: unknown,
    observacao: unknown,
    data: DataDaVenda = DataDaVenda.hoje()
  ): Venda {
    return new Venda({
      id: null,
      data,
      valor: Venda.validarValor(valor),
      forma: FormaDePagamento.deCodigo(forma),
      observacao: Venda.validarObservacao(observacao),
      criadoEm: null,
    });
  }

  /** Venda que já estava gravada no banco. */
  public static restaurar(dados: DadosDaVenda): Venda {
    return new Venda(dados);
  }

  /** Corrige uma venda lançada errada (valor, forma ou observação). A data não muda. */
  public corrigir(valor: unknown, forma: unknown, observacao: unknown): void {
    const novoValor = Venda.validarValor(valor);
    const novaForma = FormaDePagamento.deCodigo(forma);
    const novaObservacao = Venda.validarObservacao(observacao);
    this.valor = novoValor;
    this.forma = novaForma;
    this.observacao = novaObservacao;
  }

  public getId(): number | null {
    return this.id;
  }

  public getData(): DataDaVenda {
    return this.data;
  }

  public getValor(): number {
    return this.valor;
  }

  /** Valor em centavos inteiros: é assim que as somas são feitas, sem erro de arredondamento. */
  public getValorEmCentavos(): number {
    return Math.round(this.valor * 100);
  }

  public getForma(): FormaDePagamento {
    return this.forma;
  }

  public getObservacao(): string | null {
    return this.observacao;
  }

  public getCriadoEm(): Date | null {
    return this.criadoEm;
  }

  public toJSON() {
    return {
      id: this.id,
      data: this.data.toString(),
      valor: this.valor,
      formaPagamento: this.forma.getCodigo(),
      formaPagamentoNome: this.forma.getNome(),
      observacao: this.observacao,
      criadoEm: this.criadoEm,
    };
  }

  private static validarValor(valor: unknown): number {
    const numero = typeof valor === "string" ? Number(valor.replace(",", ".")) : valor;
    if (typeof numero !== "number" || !Number.isFinite(numero)) {
      throw new ErroDeValidacao("Informe o valor da venda.");
    }
    const emCentavos = Math.round(numero * 100);
    if (emCentavos <= 0) {
      throw new ErroDeValidacao("O valor da venda precisa ser maior que zero.");
    }
    if (emCentavos > Venda.VALOR_MAXIMO * 100) {
      throw new ErroDeValidacao("Valor alto demais para uma venda. Confira o número digitado.");
    }
    return emCentavos / 100;
  }

  private static validarObservacao(observacao: unknown): string | null {
    if (observacao === undefined || observacao === null) {
      return null;
    }
    const texto = String(observacao).trim();
    if (texto.length > Venda.TAMANHO_MAXIMO_OBSERVACAO) {
      throw new ErroDeValidacao(
        `A observação pode ter no máximo ${Venda.TAMANHO_MAXIMO_OBSERVACAO} caracteres.`
      );
    }
    return texto === "" ? null : texto;
  }
}
