/**
 * Escala vertical dos gráficos de barras: escolhe um passo "redondo" para a grade
 * (100, 250, 500, 1.000...) e quantas linhas forem necessárias para caber o maior valor,
 * de modo que o topo do gráfico fique logo acima da maior barra.
 */
export class EscalaDoGrafico {
  private static readonly PASSOS = [1, 2, 2.5, 5, 10];

  private readonly passo: number;
  private readonly linhas: number;

  constructor(maiorValor: number, linhasDesejadas = 4) {
    if (maiorValor <= 0) {
      // Gráfico sem vendas: escala padrão de R$ 0 a R$ 100.
      this.passo = 25;
      this.linhas = 4;
      return;
    }
    this.passo = EscalaDoGrafico.passoRedondo(maiorValor / linhasDesejadas);
    this.linhas = Math.max(1, Math.ceil(maiorValor / this.passo));
  }

  public getMaximo(): number {
    return this.passo * this.linhas;
  }

  /** Valores das linhas de grade, de baixo para cima (0 ... máximo). */
  public marcas(): number[] {
    return Array.from({ length: this.linhas + 1 }, (_, i) => this.passo * i);
  }

  /** Altura de um valor em % da área do gráfico. */
  public percentual(valor: number): number {
    return (valor / this.getMaximo()) * 100;
  }

  /** O passo redondo mais próximo do passo bruto (ex: 511 → 500). */
  private static passoRedondo(bruto: number): number {
    const potencia = 10 ** Math.floor(Math.log10(bruto));
    const candidatos = EscalaDoGrafico.PASSOS.map((p) => p * potencia);
    return candidatos.reduce((melhor, c) => (Math.abs(c - bruto) < Math.abs(melhor - bruto) ? c : melhor));
  }
}
