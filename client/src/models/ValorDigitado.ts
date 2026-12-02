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

  /**
   * Novo valor depois de uma edição no campo, como numa maquininha: não importa
   * onde está o cursor, os números digitados entram sempre no fim e apagar tira
   * sempre o último número. (No celular é fácil tocar no meio do campo; sem isso
   * os números iam parar no lugar errado: 4990 virava R$ 49.900,00.)
   */
  public aposEdicao(textoNovo: string): ValorDigitado {
    const antigo = this.formatar();
    let inicio = 0;
    while (inicio < antigo.length && inicio < textoNovo.length && antigo[inicio] === textoNovo[inicio]) {
      inicio++;
    }
    let fimAntigo = antigo.length;
    let fimNovo = textoNovo.length;
    while (fimAntigo > inicio && fimNovo > inicio && antigo[fimAntigo - 1] === textoNovo[fimNovo - 1]) {
      fimAntigo--;
      fimNovo--;
    }
    const inseridos = textoNovo.slice(inicio, fimNovo).replace(/\D/g, "");
    const apagados = antigo.slice(inicio, fimAntigo).replace(/\D/g, "").length;

    // Trocou um trecho por outro (colou um valor, digitou com tudo selecionado): lê o texto todo.
    if (apagados > 0 && inseridos !== "") {
      return ValorDigitado.doTexto(textoNovo);
    }
    const digitos = this.centavos === 0 ? "" : String(this.centavos);
    return ValorDigitado.doTexto(digitos.slice(0, digitos.length - apagados) + inseridos);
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
