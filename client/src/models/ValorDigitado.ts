import { Dinheiro } from "./Dinheiro";

/**
 * Campo de valor "estilo maquininha": a pessoa digita só números e eles entram
 * pela direita como centavos (digitar 4 9 9 0 mostra R$ 49,90). Funciona bem
 * no teclado numérico do celular e nunca gera um valor mal formatado.
 */
export class ValorDigitado {
  private static readonly MAXIMO_DIGITOS = 9; // até R$ 9.999.999,99

  private readonly centavos: number;

  private constructor(centavos: number) {
    this.centavos = centavos;
  }

  public static vazio(): ValorDigitado {
    return new ValorDigitado(0);
  }

  public static deValor(valor: number): ValorDigitado {
    return new ValorDigitado(Math.round(valor * 100));
  }

  /** Lê o que está no campo (com R$, pontos e vírgula) e fica só com os dígitos. */
  public static doTexto(texto: string): ValorDigitado {
    const digitos = texto.replace(/\D/g, "").replace(/^0+/, "").slice(0, ValorDigitado.MAXIMO_DIGITOS);
    return new ValorDigitado(digitos === "" ? 0 : Number(digitos));
  }

  public getValor(): number {
    return this.centavos / 100;
  }

  public estaPreenchido(): boolean {
    return this.centavos > 0;
  }

  public formatar(): string {
    return new Dinheiro(this.getValor()).formatar();
  }
}
