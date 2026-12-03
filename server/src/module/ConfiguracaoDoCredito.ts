import { TabelaDeTaxas } from "./TabelaDeTaxas";

/**
 * Como o balcão trata as vendas no cartão de crédito: se simula as parcelas e com quais taxas.
 *
 * Com a simulação desligada (o padrão), a venda no crédito é registrada só com o valor e a
 * forma de pagamento. Ligada, o balcão mostra as parcelas de à vista até 10x com as taxas
 * de cada bandeira. Enquanto o master não salva as taxas, valem as de exemplo.
 */
export class ConfiguracaoDoCredito {
  constructor(
    private readonly taxas: TabelaDeTaxas,
    /** false enquanto as taxas não foram salvas no painel (estão as de exemplo). */
    private readonly configurada: boolean,
    private readonly simulacaoAtiva: boolean
  ) {}

  /** Nada salvo ainda: simulação desligada e taxas de exemplo. */
  public static padrao(): ConfiguracaoDoCredito {
    return new ConfiguracaoDoCredito(TabelaDeTaxas.exemplo(), false, false);
  }

  public getTaxas(): TabelaDeTaxas {
    return this.taxas;
  }

  public toJSON() {
    return {
      simulacaoAtiva: this.simulacaoAtiva,
      configurada: this.configurada,
      maximoDeParcelas: TabelaDeTaxas.MAXIMO_DE_PARCELAS,
      bandeiras: this.taxas.toJSON(),
    };
  }
}
