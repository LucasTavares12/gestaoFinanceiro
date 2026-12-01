import { Paleta } from "../models/Paleta";
import { PersonalizacaoService } from "./PersonalizacaoService";
import type { PersonalizacaoDTO } from "./types";

/**
 * Mantém a logo e as cores aplicadas em todas as telas.
 *  - Ao abrir, aplica na hora a última personalização guardada no aparelho (sem
 *    "piscar" o tema padrão) e depois confere a versão atual no servidor.
 *  - Na aba Personalização, `previsualizar` mostra as mudanças antes de salvar
 *    e `descartar` volta para o que está salvo.
 * Os componentes leem com o hook `useTema`.
 */
export class TemaDoSistema {
  private static readonly CHAVE = "gestao-financeira-personalizacao";

  private static salvo: PersonalizacaoDTO = TemaDoSistema.lerDoAparelho();
  private static atual: PersonalizacaoDTO = TemaDoSistema.salvo;
  private static readonly ouvintes = new Set<() => void>();

  public static iniciar(): void {
    TemaDoSistema.aplicar(TemaDoSistema.atual);
    new PersonalizacaoService()
      .buscar()
      .then((personalizacao) => TemaDoSistema.confirmar(personalizacao))
      .catch(() => {
        // Servidor fora do ar: continua com a última personalização conhecida.
      });
  }

  public static getAtual(): PersonalizacaoDTO {
    return TemaDoSistema.atual;
  }

  public static getSalvo(): PersonalizacaoDTO {
    return TemaDoSistema.salvo;
  }

  /** Para `useSyncExternalStore`: avisa quando a logo ou as cores mudam. */
  public static assinar(ouvinte: () => void): () => void {
    TemaDoSistema.ouvintes.add(ouvinte);
    return () => TemaDoSistema.ouvintes.delete(ouvinte);
  }

  /** Mostra uma personalização ainda não salva (só neste navegador, até sair da tela). */
  public static previsualizar(personalizacao: PersonalizacaoDTO): void {
    TemaDoSistema.aplicar(personalizacao);
  }

  public static descartar(): void {
    TemaDoSistema.aplicar(TemaDoSistema.salvo);
  }

  /** Personalização que está no servidor: passa a valer e fica guardada no aparelho. */
  public static confirmar(personalizacao: PersonalizacaoDTO): void {
    TemaDoSistema.salvo = personalizacao;
    TemaDoSistema.guardarNoAparelho(personalizacao);
    TemaDoSistema.aplicar(personalizacao);
  }

  private static aplicar(personalizacao: PersonalizacaoDTO): void {
    TemaDoSistema.atual = personalizacao;
    const paleta = Paleta.de(personalizacao);
    paleta.aplicarEm(document.documentElement);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", paleta.getCorDaBarra());
    document.querySelector('link[rel="icon"]')?.setAttribute("href", personalizacao.logo ?? "/favicon.svg");
    TemaDoSistema.ouvintes.forEach((ouvinte) => ouvinte());
  }

  private static lerDoAparelho(): PersonalizacaoDTO {
    try {
      const texto = localStorage.getItem(TemaDoSistema.CHAVE);
      const lido = texto ? (JSON.parse(texto) as PersonalizacaoDTO) : null;
      if (lido && [lido.corFundo, lido.corTexto, lido.corDestaque].every(Paleta.ehHexValido)) {
        return { ...lido, logo: lido.logo ?? null };
      }
    } catch {
      // Sem armazenamento ou conteúdo estragado: usa o padrão.
    }
    return Paleta.PADRAO;
  }

  private static guardarNoAparelho(personalizacao: PersonalizacaoDTO): void {
    try {
      localStorage.setItem(TemaDoSistema.CHAVE, JSON.stringify(personalizacao));
    } catch {
      // Sem armazenamento (ou cheio): o tema só demora um instante a mais na próxima abertura.
    }
  }
}
