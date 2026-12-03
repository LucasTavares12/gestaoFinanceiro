import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { DataDaVenda } from "./DataDaVenda";
import { FormaDePagamento } from "./FormaDePagamento";
import { PagamentoNoCredito } from "./PagamentoNoCredito";
import { TabelaDeTaxas } from "./TabelaDeTaxas";
import { Troco } from "./Troco";

export interface DadosDaVenda {
  id: number | null;
  data: DataDaVenda;
  valor: number;
  forma: FormaDePagamento;
  observacao: string | null;
  troco: Troco | null;
  credito: PagamentoNoCredito | null;
  criadoEm: Date | null;
}

/**
 * Uma venda: cada linha do antigo caderno. Encapsula as regras do que é uma venda
 * válida (valor positivo, em centavos exatos, forma de pagamento conhecida), e só
 * deixa mudar os dados por `corrigir`, que confere tudo de novo.
 *
 * O `valor` é o valor da venda (a soma dos produtos). Se foi paga em dinheiro e o
 * cliente entregou mais, a diferença é o troco, uma saída de caixa devolvida em
 * dinheiro ou Pix:
 *   valor recebido = valor da venda + troco   (ex: R$ 49,90 + R$ 50,10 = R$ 100,00)
 * Sem troco (valor certinho, ou em Pix/cartão), o recebido é o próprio valor da venda.
 *
 * No cartão de crédito, guarda também a bandeira, as parcelas e o valor cobrado na
 * maquininha (com a taxa repassada ao cliente). O `valor` continua sendo o da venda.
 */
export class Venda {
  public static readonly VALOR_MAXIMO = 1_000_000;
  public static readonly TAMANHO_MAXIMO_OBSERVACAO = 255;

  private readonly id: number | null;
  private readonly data: DataDaVenda;
  private valor: number;
  private forma: FormaDePagamento;
  private observacao: string | null;
  private troco: Troco | null;
  private credito: PagamentoNoCredito | null;
  private readonly criadoEm: Date | null;

  private constructor(dados: DadosDaVenda) {
    this.id = dados.id;
    this.data = dados.data;
    this.valor = dados.valor;
    this.forma = dados.forma;
    this.observacao = dados.observacao;
    this.troco = dados.troco;
    this.credito = dados.credito;
    this.criadoEm = dados.criadoEm;
  }

  /**
   * Venda nova, lançada agora pela tela. Por padrão entra no dia de hoje.
   * `troco`: `null` (sem troco) ou `{ valor, forma }` — só em venda paga em dinheiro.
   * `credito`: `null` ou `{ bandeira, parcelas }` — só no cartão de crédito; o valor cobrado
   * é calculado com as `taxas` do cartão.
   */
  public static nova(
    valor: unknown,
    forma: unknown,
    observacao: unknown,
    data: DataDaVenda = DataDaVenda.hoje(),
    troco: unknown = null,
    credito: unknown = null,
    taxas: TabelaDeTaxas = TabelaDeTaxas.exemplo()
  ): Venda {
    const valorValido = Venda.validarValor(valor);
    const formaValida = FormaDePagamento.deCodigo(forma);
    return new Venda({
      id: null,
      data,
      valor: valorValido,
      forma: formaValida,
      observacao: Venda.validarObservacao(observacao),
      troco: Venda.validarTroco(troco, formaValida),
      credito: Venda.validarCredito(credito, formaValida, valorValido, taxas),
      criadoEm: null,
    });
  }

  /** Venda que já estava gravada no banco. */
  public static restaurar(dados: DadosDaVenda): Venda {
    return new Venda(dados);
  }

  /**
   * Corrige uma venda lançada errada (valor, forma, observação, troco ou parcelamento). A data não muda.
   * Se o valor, a bandeira e as parcelas continuam os mesmos, o valor cobrado na época é mantido
   * (mesmo que as taxas tenham mudado depois).
   */
  public corrigir(
    valor: unknown,
    forma: unknown,
    observacao: unknown,
    troco: unknown = null,
    credito: unknown = null,
    taxas: TabelaDeTaxas = TabelaDeTaxas.exemplo()
  ): void {
    const novoValor = Venda.validarValor(valor);
    const novaForma = FormaDePagamento.deCodigo(forma);
    const novaObservacao = Venda.validarObservacao(observacao);
    const novoTroco = Venda.validarTroco(troco, novaForma);
    let novoCredito = Venda.validarCredito(credito, novaForma, novoValor, taxas);
    if (novoCredito && this.credito && novoValor === this.valor && novoCredito.mesmaEscolha(this.credito)) {
      novoCredito = this.credito;
    }
    this.valor = novoValor;
    this.forma = novaForma;
    this.observacao = novaObservacao;
    this.troco = novoTroco;
    this.credito = novoCredito;
  }

  public getId(): number | null {
    return this.id;
  }

  public getData(): DataDaVenda {
    return this.data;
  }

  /** Valor da venda (a soma dos produtos). */
  public getValor(): number {
    return this.valor;
  }

  /** Valor da venda em centavos inteiros: é assim que as somas são feitas, sem erro de arredondamento. */
  public getValorEmCentavos(): number {
    return Math.round(this.valor * 100);
  }

  /** Quanto o cliente entregou: valor da venda + troco (em centavos). */
  public getValorRecebidoEmCentavos(): number {
    return this.getValorEmCentavos() + (this.troco?.getValorEmCentavos() ?? 0);
  }

  public getValorRecebido(): number {
    return this.getValorRecebidoEmCentavos() / 100;
  }

  public getForma(): FormaDePagamento {
    return this.forma;
  }

  public getObservacao(): string | null {
    return this.observacao;
  }

  /** Troco devolvido ao cliente, ou `null` se não precisou de troco. */
  public getTroco(): Troco | null {
    return this.troco;
  }

  /** Bandeira, parcelas e valor cobrado no crédito, ou `null` se não foi no crédito parcelado. */
  public getCredito(): PagamentoNoCredito | null {
    return this.credito;
  }

  public getCriadoEm(): Date | null {
    return this.criadoEm;
  }

  public toJSON() {
    return {
      id: this.id,
      data: this.data.toString(),
      valor: this.valor,
      valorRecebido: this.getValorRecebido(),
      formaPagamento: this.forma.getCodigo(),
      formaPagamentoNome: this.forma.getNome(),
      observacao: this.observacao,
      troco: this.troco?.toJSON() ?? null,
      credito: this.credito?.toJSON() ?? null,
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

  private static validarTroco(troco: unknown, forma: FormaDePagamento): Troco | null {
    const trocoValido = Troco.deDados(troco);
    if (!trocoValido) {
      return null;
    }
    if (forma !== FormaDePagamento.DINHEIRO) {
      throw new ErroDeValidacao("Troco só existe em venda paga em dinheiro.");
    }
    return trocoValido;
  }

  private static validarCredito(
    credito: unknown,
    forma: FormaDePagamento,
    valor: number,
    taxas: TabelaDeTaxas
  ): PagamentoNoCredito | null {
    const creditoValido = PagamentoNoCredito.deDados(credito, valor, taxas);
    if (creditoValido && forma !== FormaDePagamento.CARTAO_CREDITO) {
      throw new ErroDeValidacao("Bandeira e parcelas só existem em venda no cartão de crédito.");
    }
    return creditoValido;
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
