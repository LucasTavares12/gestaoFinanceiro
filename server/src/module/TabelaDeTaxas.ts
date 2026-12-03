import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { BandeiraDoCartao, CodigoBandeira } from "./BandeiraDoCartao";

/** Uma linha da simulação: em quantas vezes, a taxa e quanto o cliente paga. */
export interface OpcaoDeParcelamento {
  parcelas: number;
  taxa: number;
  valorCobrado: number;
  valorParcela: number;
}

/**
 * Taxas do cartão no crédito, por bandeira e número de parcelas (1x = à vista, até 10x),
 * em porcentagem, como aparecem na maquininha da loja. O master preenche no painel.
 *
 * A simulação repassa a taxa para o cliente, como o aplicativo da maquininha faz:
 *   valor cobrado = valor da venda ÷ (1 − taxa)
 * Assim, depois que a maquininha desconta a taxa, a loja recebe o valor da venda.
 * Ex: venda de R$ 100,00 em 3x com taxa de 5% → cobra R$ 105,26 (3x de R$ 35,09).
 */
export class TabelaDeTaxas {
  public static readonly MAXIMO_DE_PARCELAS = 10;
  public static readonly TAXA_MAXIMA = 50;

  /**
   * Taxas de exemplo: usadas enquanto o master não salva as taxas da loja.
   * Precisam ser conferidas na maquininha.
   */
  private static readonly TAXAS_DE_EXEMPLO: readonly number[] = [3.15, 4.59, 5.29, 5.99, 6.69, 7.39, 8.09, 8.79, 9.49, 10.19];

  private constructor(private readonly taxas: ReadonlyMap<CodigoBandeira, readonly number[]>) {}

  public static exemplo(): TabelaDeTaxas {
    const taxas = new Map<CodigoBandeira, readonly number[]>();
    for (const bandeira of BandeiraDoCartao.todas()) {
      taxas.set(bandeira.getCodigo(), TabelaDeTaxas.TAXAS_DE_EXEMPLO);
    }
    return new TabelaDeTaxas(taxas);
  }

  /** Taxas gravadas no banco (bandeira → parcelas → taxa). O que faltar fica com o exemplo. */
  public static restaurar(gravadas: ReadonlyMap<CodigoBandeira, ReadonlyMap<number, number>>): TabelaDeTaxas {
    const taxas = new Map<CodigoBandeira, readonly number[]>();
    for (const bandeira of BandeiraDoCartao.todas()) {
      const daBandeira = gravadas.get(bandeira.getCodigo());
      taxas.set(
        bandeira.getCodigo(),
        TabelaDeTaxas.TAXAS_DE_EXEMPLO.map((exemplo, i) => daBandeira?.get(i + 1) ?? exemplo)
      );
    }
    return new TabelaDeTaxas(taxas);
  }

  /** Lê as taxas enviadas pelo painel: `[{ codigo, taxas: [1x, 2x, ..., 10x] }]`, uma por bandeira. */
  public static deDados(lista: unknown): TabelaDeTaxas {
    if (!Array.isArray(lista)) {
      throw new ErroDeValidacao("Envie as taxas de cada bandeira.");
    }
    const taxas = new Map<CodigoBandeira, readonly number[]>();
    for (const item of lista) {
      const { codigo, taxas: daBandeira } = (item ?? {}) as { codigo?: unknown; taxas?: unknown };
      const bandeira = BandeiraDoCartao.deCodigo(codigo);
      if (!Array.isArray(daBandeira) || daBandeira.length !== TabelaDeTaxas.MAXIMO_DE_PARCELAS) {
        throw new ErroDeValidacao(
          `Informe as taxas de 1x a ${TabelaDeTaxas.MAXIMO_DE_PARCELAS}x da bandeira ${bandeira.getNome()}.`
        );
      }
      taxas.set(
        bandeira.getCodigo(),
        daBandeira.map((taxa, i) => TabelaDeTaxas.validarTaxa(taxa, bandeira, i + 1))
      );
    }
    const faltando = BandeiraDoCartao.todas().find((b) => !taxas.has(b.getCodigo()));
    if (faltando) {
      throw new ErroDeValidacao(`Faltam as taxas da bandeira ${faltando.getNome()}.`);
    }
    return new TabelaDeTaxas(taxas);
  }

  /** Taxa (%) da bandeira em `parcelas` vezes. */
  public taxa(bandeira: BandeiraDoCartao, parcelas: number): number {
    return (this.taxas.get(bandeira.getCodigo()) as readonly number[])[parcelas - 1];
  }

  /** As opções de 1x a 10x para uma venda de `valor` reais nesta bandeira. */
  public simular(valor: number, bandeira: BandeiraDoCartao): OpcaoDeParcelamento[] {
    return Array.from({ length: TabelaDeTaxas.MAXIMO_DE_PARCELAS }, (_, i) => this.opcao(valor, bandeira, i + 1));
  }

  /** Uma opção da simulação: quanto o cliente paga em `parcelas` vezes. */
  public opcao(valor: number, bandeira: BandeiraDoCartao, parcelas: number): OpcaoDeParcelamento {
    TabelaDeTaxas.validarParcelas(parcelas);
    const taxa = this.taxa(bandeira, parcelas);
    const cobradoCentavos = Math.round(Math.round(valor * 100) / (1 - taxa / 100));
    return {
      parcelas,
      taxa,
      valorCobrado: cobradoCentavos / 100,
      valorParcela: Math.round(cobradoCentavos / parcelas) / 100,
    };
  }

  /** Para gravar: uma linha por bandeira e número de parcelas. */
  public linhas(): { bandeira: CodigoBandeira; parcelas: number; taxa: number }[] {
    return BandeiraDoCartao.todas().flatMap((bandeira) =>
      (this.taxas.get(bandeira.getCodigo()) as readonly number[]).map((taxa, i) => ({
        bandeira: bandeira.getCodigo(),
        parcelas: i + 1,
        taxa,
      }))
    );
  }

  /** Uma entrada por bandeira: `{ codigo, nome, taxas: [1x, ..., 10x] }`. */
  public toJSON() {
    return BandeiraDoCartao.todas().map((bandeira) => ({
      codigo: bandeira.getCodigo(),
      nome: bandeira.getNome(),
      taxas: [...(this.taxas.get(bandeira.getCodigo()) as readonly number[])],
    }));
  }

  public static validarParcelas(parcelas: unknown): number {
    const numero = typeof parcelas === "string" ? Number(parcelas) : parcelas;
    if (
      typeof numero !== "number" ||
      !Number.isInteger(numero) ||
      numero < 1 ||
      numero > TabelaDeTaxas.MAXIMO_DE_PARCELAS
    ) {
      throw new ErroDeValidacao(`Escolha em quantas vezes: de 1x a ${TabelaDeTaxas.MAXIMO_DE_PARCELAS}x.`);
    }
    return numero;
  }

  private static validarTaxa(taxa: unknown, bandeira: BandeiraDoCartao, parcelas: number): number {
    const numero = typeof taxa === "string" ? Number(taxa.replace(",", ".")) : taxa;
    if (typeof numero !== "number" || !Number.isFinite(numero) || numero < 0 || numero > TabelaDeTaxas.TAXA_MAXIMA) {
      throw new ErroDeValidacao(
        `Taxa inválida em ${bandeira.getNome()} ${parcelas}x: use um número de 0 a ${TabelaDeTaxas.TAXA_MAXIMA}%.`
      );
    }
    return Math.round(numero * 100) / 100;
  }
}
