import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { CorDoSistema } from "./CorDoSistema";
import { LogoDoSistema } from "./LogoDoSistema";

export interface DadosDaPersonalizacao {
  corFundo: CorDoSistema;
  corTexto: CorDoSistema;
  corDestaque: CorDoSistema;
  logo: LogoDoSistema | null;
}

/**
 * Identidade visual do sistema, escolhida pelo master no painel e usada em todas
 * as telas (balcão, login e painel):
 *  - cor de fundo (padrão: branco);
 *  - cor dos textos e da barra do topo (padrão: preto);
 *  - cor de destaque, dos botões e itens selecionados (padrão: laranja);
 *  - logo (opcional; sem ela, aparece o ícone "R$").
 * Os outros tons (bordas, textos secundários, fundos suaves) são derivados dessas cores na tela.
 */
export class Personalizacao {
  public static readonly COR_FUNDO_PADRAO = "#ffffff";
  public static readonly COR_TEXTO_PADRAO = "#111111";
  public static readonly COR_DESTAQUE_PADRAO = "#fb7b04";

  /** Mínimo da WCAG (nível AA) para texto comum. */
  public static readonly CONTRASTE_MINIMO = 4.5;

  private constructor(private readonly dados: DadosDaPersonalizacao) {}

  public static padrao(): Personalizacao {
    return new Personalizacao({
      corFundo: CorDoSistema.deHex(Personalizacao.COR_FUNDO_PADRAO),
      corTexto: CorDoSistema.deHex(Personalizacao.COR_TEXTO_PADRAO),
      corDestaque: CorDoSistema.deHex(Personalizacao.COR_DESTAQUE_PADRAO),
      logo: null,
    });
  }

  /** Dados vindos da tela: valida cada cor, a logo e se o texto fica legível sobre o fundo. */
  public static criar(corFundo: unknown, corTexto: unknown, corDestaque: unknown, logo: unknown): Personalizacao {
    const fundo = CorDoSistema.deHex(corFundo, "Cor de fundo");
    const texto = CorDoSistema.deHex(corTexto, "Cor dos textos");
    const destaque = CorDoSistema.deHex(corDestaque, "Cor de destaque");

    if (fundo.contrasteCom(texto) < Personalizacao.CONTRASTE_MINIMO) {
      throw new ErroDeValidacao(
        "A cor dos textos está muito parecida com a cor de fundo: os textos ficariam difíceis de ler."
      );
    }
    if (destaque.equals(fundo)) {
      throw new ErroDeValidacao("A cor de destaque precisa ser diferente da cor de fundo.");
    }

    const semLogo = logo === null || logo === undefined || logo === "";
    return new Personalizacao({
      corFundo: fundo,
      corTexto: texto,
      corDestaque: destaque,
      logo: semLogo ? null : LogoDoSistema.deDataUrl(logo),
    });
  }

  public static restaurar(dados: DadosDaPersonalizacao): Personalizacao {
    return new Personalizacao(dados);
  }

  public getCorFundo(): CorDoSistema {
    return this.dados.corFundo;
  }

  public getCorTexto(): CorDoSistema {
    return this.dados.corTexto;
  }

  public getCorDestaque(): CorDoSistema {
    return this.dados.corDestaque;
  }

  public getLogo(): LogoDoSistema | null {
    return this.dados.logo;
  }

  public toJSON() {
    return {
      corFundo: this.dados.corFundo.getHex(),
      corTexto: this.dados.corTexto.getHex(),
      corDestaque: this.dados.corDestaque.getHex(),
      logo: this.dados.logo?.getDataUrl() ?? null,
    };
  }
}
