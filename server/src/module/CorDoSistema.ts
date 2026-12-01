import { ErroDeValidacao } from "../erros/ErroDeValidacao";

/**
 * Uma cor da identidade visual, sempre no formato "#rrggbb" (minúsculo).
 * Também sabe calcular o contraste com outra cor (WCAG), para o sistema
 * não aceitar uma combinação de texto e fundo impossível de ler.
 */
export class CorDoSistema {
  private static readonly FORMATO = /^#[0-9a-f]{6}$/;
  private static readonly FORMATO_CURTO = /^#[0-9a-f]{3}$/;

  private constructor(private readonly hex: string) {}

  /** Aceita "#RRGGBB" ou "#RGB" (com ou sem espaços); `nome` entra na mensagem de erro. */
  public static deHex(valor: unknown, nome = "Cor"): CorDoSistema {
    let texto = String(valor ?? "").trim().toLowerCase();
    if (CorDoSistema.FORMATO_CURTO.test(texto)) {
      texto = "#" + [...texto.slice(1)].map((c) => c + c).join("");
    }
    if (!CorDoSistema.FORMATO.test(texto)) {
      throw new ErroDeValidacao(`${nome} inválida. Use o formato #RRGGBB.`);
    }
    return new CorDoSistema(texto);
  }

  public getHex(): string {
    return this.hex;
  }

  /** Luminância relativa (0 = preto, 1 = branco), como definida pela WCAG. */
  public luminancia(): number {
    const canais = [1, 3, 5].map((i) => parseInt(this.hex.slice(i, i + 2), 16) / 255);
    const [r, g, b] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /** Razão de contraste entre as duas cores: de 1 (iguais) a 21 (preto e branco). */
  public contrasteCom(outra: CorDoSistema): number {
    const [clara, escura] = [this.luminancia(), outra.luminancia()].sort((a, b) => b - a);
    return (clara + 0.05) / (escura + 0.05);
  }

  public equals(outra: CorDoSistema): boolean {
    return this.hex === outra.hex;
  }
}
