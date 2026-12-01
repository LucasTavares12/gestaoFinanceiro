import type { CodigoFormaDePagamento, CodigoFormaDoTroco, NovoTrocoDTO, VendaDTO } from "../services/types";
import { ValorDigitado } from "./ValorDigitado";

/**
 * Venda paga em dinheiro: quanto o cliente entregou e, se passou do valor da venda,
 * o troco (a diferença) e se foi devolvido em dinheiro ou em Pix.
 * "Valor certinho" = o cliente entregou exatamente o valor da venda, sem troco.
 * Imutável: cada mudança devolve um objeto novo (bom para o estado do React).
 */
export class PagamentoEmDinheiro {
  private readonly certinho: boolean;
  private readonly recebido: ValorDigitado;
  private readonly formaDoTroco: CodigoFormaDoTroco;

  private constructor(certinho: boolean, recebido: ValorDigitado, formaDoTroco: CodigoFormaDoTroco) {
    this.certinho = certinho;
    this.recebido = recebido;
    this.formaDoTroco = formaDoTroco;
  }

  /** Começa em branco: a pessoa digita quanto recebeu ou toca em "Valor certinho". */
  public static vazio(): PagamentoEmDinheiro {
    return new PagamentoEmDinheiro(false, ValorDigitado.vazio(), "DINHEIRO");
  }

  /** Para corrigir uma venda já gravada. */
  public static daVenda(venda: VendaDTO): PagamentoEmDinheiro {
    if (!venda.troco) {
      return new PagamentoEmDinheiro(true, ValorDigitado.vazio(), "DINHEIRO");
    }
    return new PagamentoEmDinheiro(false, ValorDigitado.deValor(venda.valorRecebido), venda.troco.forma);
  }

  public ehCertinho(): boolean {
    return this.certinho;
  }

  /** O que aparece no campo "Valor recebido" (no valor certinho, o próprio valor da venda). */
  public recebidoNaTela(valorDaVenda: ValorDigitado): ValorDigitado {
    return this.certinho ? valorDaVenda : this.recebido;
  }

  public getFormaDoTroco(): CodigoFormaDoTroco {
    return this.formaDoTroco;
  }

  public comCertinho(certinho: boolean): PagamentoEmDinheiro {
    return new PagamentoEmDinheiro(certinho, this.recebido, this.formaDoTroco);
  }

  /** Digitou o valor recebido: deixa de ser "valor certinho". */
  public comRecebido(recebido: ValorDigitado): PagamentoEmDinheiro {
    return new PagamentoEmDinheiro(false, recebido, this.formaDoTroco);
  }

  public comFormaDoTroco(forma: CodigoFormaDoTroco): PagamentoEmDinheiro {
    return new PagamentoEmDinheiro(this.certinho, this.recebido, forma);
  }

  /** Troco a devolver = recebido − valor da venda (0 no valor certinho). */
  public troco(valorDaVenda: ValorDigitado): number {
    if (this.certinho || !this.recebido.estaPreenchido()) {
      return 0;
    }
    return Math.round((this.recebido.getValor() - valorDaVenda.getValor()) * 100) / 100;
  }

  /** O que impede registrar (ou `null`). Só vale para venda em dinheiro. */
  public problema(valorDaVenda: ValorDigitado, formaDaVenda: CodigoFormaDePagamento | null): string | null {
    if (formaDaVenda !== "DINHEIRO" || this.certinho) {
      return null;
    }
    if (!this.recebido.estaPreenchido()) {
      return 'Informe quanto o cliente entregou ou toque em "Valor certinho".';
    }
    if (valorDaVenda.estaPreenchido() && this.troco(valorDaVenda) < 0) {
      return "O valor recebido é menor que o valor da venda.";
    }
    return null;
  }

  /** O troco que vai para o servidor: `null` se não houve troco ou a venda não é em dinheiro. */
  public trocoParaEnvio(valorDaVenda: ValorDigitado, formaDaVenda: CodigoFormaDePagamento | null): NovoTrocoDTO | null {
    const troco = this.troco(valorDaVenda);
    if (formaDaVenda !== "DINHEIRO" || troco <= 0) {
      return null;
    }
    return { valor: troco, forma: this.formaDoTroco };
  }
}
