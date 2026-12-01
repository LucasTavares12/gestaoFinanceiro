import type { PersonalizacaoDTO } from "../services/types";

/**
 * As três cores principais do sistema e o que se calcula a partir delas.
 * O CSS deriva os outros tons (bordas, textos secundários, fundos suaves) com
 * `color-mix`; aqui fica só o que o CSS não sabe fazer: escolher a cor do texto
 * que vai sobre o destaque e dizer se o tema é claro ou escuro.
 */
export class Paleta {
  /** Mínimo da WCAG (nível AA) para texto comum; o servidor usa o mesmo valor. */
  public static readonly CONTRASTE_MINIMO = 4.5;

  /** Branco, preto e laranja (o mesmo padrão do servidor). */
  public static readonly PADRAO: PersonalizacaoDTO = {
    corFundo: "#ffffff",
    corTexto: "#111111",
    corDestaque: "#fb7b04",
    logo: null,
  };

  private readonly fundo: string;
  private readonly texto: string;
  private readonly destaque: string;

  constructor(fundo: string, texto: string, destaque: string) {
    this.fundo = fundo;
    this.texto = texto;
    this.destaque = destaque;
  }

  public static de(personalizacao: PersonalizacaoDTO): Paleta {
    return new Paleta(personalizacao.corFundo, personalizacao.corTexto, personalizacao.corDestaque);
  }

  public static ehHexValido(valor: string): boolean {
    return /^#[0-9a-fA-F]{6}$/.test(valor);
  }

  /** Luminância relativa da WCAG (0 = preto, 1 = branco). */
  public static luminancia(hex: string): number {
    const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const [r, g, b] = canais.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  public static contraste(a: string, b: string): number {
    const [clara, escura] = [Paleta.luminancia(a), Paleta.luminancia(b)].sort((x, y) => y - x);
    return (clara + 0.05) / (escura + 0.05);
  }

  /** Os textos ficam legíveis sobre o fundo? */
  public textoLegivel(): boolean {
    return Paleta.contraste(this.fundo, this.texto) >= Paleta.CONTRASTE_MINIMO;
  }

  /**
   * Cor do texto em cima do destaque (ex: dentro do botão laranja): a cor de fundo
   * ou a dos textos, a que contrastar mais. Se nenhuma for boa, branco ou preto.
   */
  public corSobreDestaque(): string {
    const contra = (cor: string) => Paleta.contraste(cor, this.destaque);
    const daPaleta = contra(this.texto) >= contra(this.fundo) ? this.texto : this.fundo;
    if (Paleta.contraste(daPaleta, this.destaque) >= Paleta.CONTRASTE_MINIMO) {
      return daPaleta;
    }
    return contra("#000000") >= contra("#ffffff") ? "#000000" : "#ffffff";
  }

  public ehEscura(): boolean {
    return Paleta.luminancia(this.fundo) < 0.35;
  }

  /** Coloca as cores nas variáveis CSS da página inteira. */
  public aplicarEm(raiz: HTMLElement): void {
    raiz.style.setProperty("--cor-fundo", this.fundo);
    raiz.style.setProperty("--cor-texto", this.texto);
    raiz.style.setProperty("--cor-destaque", this.destaque);
    raiz.style.setProperty("--cor-sobre-destaque", this.corSobreDestaque());
    raiz.style.colorScheme = this.ehEscura() ? "dark" : "light";
  }

  /** A barra do topo usa a cor dos textos: é ela que o navegador do celular deve imitar. */
  public getCorDaBarra(): string {
    return this.texto;
  }
}
