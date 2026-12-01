import { ErroDeValidacao } from "../erros/ErroDeValidacao";

/**
 * Logo da loja, guardada como "data URL" (a própria imagem em base64), para não
 * depender de um servidor de arquivos. Só aceita formatos de imagem comuns e um
 * tamanho limitado, porque a logo é carregada em toda tela.
 */
export class LogoDoSistema {
  /** ~500 KB de imagem (o base64 ocupa 4/3 do tamanho original). */
  public static readonly TAMANHO_MAXIMO = 700_000;

  private static readonly FORMATO = /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;

  private constructor(private readonly dataUrl: string) {}

  public static deDataUrl(valor: unknown): LogoDoSistema {
    const texto = String(valor ?? "").trim();
    if (texto.length > LogoDoSistema.TAMANHO_MAXIMO) {
      throw new ErroDeValidacao("A logo é grande demais. Use uma imagem de até 500 KB.");
    }
    if (!LogoDoSistema.FORMATO.test(texto)) {
      throw new ErroDeValidacao("Logo inválida. Envie uma imagem PNG, JPG, WEBP, GIF ou SVG.");
    }
    return new LogoDoSistema(texto);
  }

  public getDataUrl(): string {
    return this.dataUrl;
  }
}
