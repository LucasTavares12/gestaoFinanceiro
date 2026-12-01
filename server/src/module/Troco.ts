import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { FormaDePagamento } from "./FormaDePagamento";

/**
 * O troco devolvido ao cliente numa venda paga em dinheiro: uma saída de caixa.
 * É a diferença entre o que o cliente entregou e o valor da venda, e guarda a
 * forma em que foi devolvido (dinheiro da gaveta ou Pix).
 * Nem toda venda em dinheiro tem troco: quando o valor veio certinho, não há troco.
 */
export class Troco {
  public static readonly VALOR_MAXIMO = 100_000;
  private static readonly FORMAS_ACEITAS: readonly FormaDePagamento[] = [FormaDePagamento.DINHEIRO, FormaDePagamento.PIX];

  private constructor(
    private readonly valor: number,
    private readonly forma: FormaDePagamento
  ) {}

  /**
   * Lê o troco enviado pela tela: `null`/vazio = sem troco; senão `{ valor, forma }`.
   */
  public static deDados(dados: unknown): Troco | null {
    if (dados === undefined || dados === null || dados === "") {
      return null;
    }
    if (typeof dados !== "object") {
      throw new ErroDeValidacao("Troco inválido.");
    }
    const { valor, forma } = dados as { valor?: unknown; forma?: unknown };
    return Troco.criar(valor, forma);
  }

  public static criar(valor: unknown, forma: unknown): Troco {
    const formaValida = Troco.FORMAS_ACEITAS.find((f) => f.getCodigo() === forma);
    if (!formaValida) {
      throw new ErroDeValidacao("Escolha como o troco foi devolvido: dinheiro ou Pix.");
    }
    return new Troco(Troco.validarValor(valor), formaValida);
  }

  public getValor(): number {
    return this.valor;
  }

  public getValorEmCentavos(): number {
    return Math.round(this.valor * 100);
  }

  public getForma(): FormaDePagamento {
    return this.forma;
  }

  public toJSON() {
    return {
      valor: this.valor,
      forma: this.forma.getCodigo(),
      formaNome: this.forma.getNome(),
    };
  }

  private static validarValor(valor: unknown): number {
    const numero = typeof valor === "string" ? Number(valor.replace(",", ".")) : valor;
    if (typeof numero !== "number" || !Number.isFinite(numero)) {
      throw new ErroDeValidacao("Informe o valor do troco.");
    }
    const emCentavos = Math.round(numero * 100);
    if (emCentavos <= 0) {
      throw new ErroDeValidacao("O valor do troco precisa ser maior que zero. Sem troco, use \"Valor certinho\".");
    }
    if (emCentavos > Troco.VALOR_MAXIMO * 100) {
      throw new ErroDeValidacao("Valor alto demais para um troco. Confira o número digitado.");
    }
    return emCentavos / 100;
  }
}
