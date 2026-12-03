import { ErroDeValidacao } from "../erros/ErroDeValidacao";

export type CodigoBandeira = "VISA" | "MASTERCARD" | "ELO" | "HIPERCARD" | "AMEX";

/**
 * Bandeira do cartão de crédito. Cada bandeira tem a sua taxa por número de parcelas
 * (ver `TabelaDeTaxas`). Como a forma de pagamento, são instâncias fixas.
 */
export class BandeiraDoCartao {
  public static readonly VISA = new BandeiraDoCartao("VISA", "Visa");
  public static readonly MASTERCARD = new BandeiraDoCartao("MASTERCARD", "Mastercard");
  public static readonly ELO = new BandeiraDoCartao("ELO", "Elo");
  public static readonly HIPERCARD = new BandeiraDoCartao("HIPERCARD", "Hipercard");
  public static readonly AMEX = new BandeiraDoCartao("AMEX", "American Express");

  private static readonly TODAS: readonly BandeiraDoCartao[] = [
    BandeiraDoCartao.VISA,
    BandeiraDoCartao.MASTERCARD,
    BandeiraDoCartao.ELO,
    BandeiraDoCartao.HIPERCARD,
    BandeiraDoCartao.AMEX,
  ];

  private constructor(
    private readonly codigo: CodigoBandeira,
    private readonly nome: string
  ) {}

  public static todas(): readonly BandeiraDoCartao[] {
    return BandeiraDoCartao.TODAS;
  }

  public static deCodigo(codigo: unknown): BandeiraDoCartao {
    const bandeira = BandeiraDoCartao.TODAS.find((b) => b.codigo === codigo);
    if (!bandeira) {
      throw new ErroDeValidacao("Escolha a bandeira do cartão.");
    }
    return bandeira;
  }

  public getCodigo(): CodigoBandeira {
    return this.codigo;
  }

  public getNome(): string {
    return this.nome;
  }
}
