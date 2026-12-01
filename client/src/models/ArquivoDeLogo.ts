/**
 * Prepara a imagem escolhida para virar a logo do sistema: confere o tipo e,
 * se for foto/bitmap, reduz para no máximo 480 px no maior lado (a logo aparece
 * pequena, e uma imagem menor carrega mais rápido em toda tela).
 * O resultado é uma "data URL", o formato que o servidor guarda.
 */
export class ArquivoDeLogo {
  private static readonly TIPOS = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];
  private static readonly LADO_MAXIMO = 480;
  /** SVG não é redimensionado: tem que caber no limite do servidor (500 KB). */
  private static readonly SVG_MAXIMO_BYTES = 500 * 1024;
  private static readonly ARQUIVO_MAXIMO_BYTES = 15 * 1024 * 1024;

  private readonly arquivo: File;

  constructor(arquivo: File) {
    this.arquivo = arquivo;
  }

  public async paraDataUrl(): Promise<string> {
    if (!ArquivoDeLogo.TIPOS.includes(this.arquivo.type)) {
      throw new Error("Escolha uma imagem PNG, JPG, WEBP, GIF ou SVG.");
    }
    if (this.arquivo.size > ArquivoDeLogo.ARQUIVO_MAXIMO_BYTES) {
      throw new Error("Imagem grande demais. Escolha um arquivo de até 15 MB.");
    }
    if (this.arquivo.type === "image/svg+xml") {
      if (this.arquivo.size > ArquivoDeLogo.SVG_MAXIMO_BYTES) {
        throw new Error("O SVG é grande demais. Use um arquivo de até 500 KB.");
      }
      return this.lerComoDataUrl();
    }
    return this.reduzir(await this.lerComoDataUrl());
  }

  private lerComoDataUrl(): Promise<string> {
    return new Promise((resolver, rejeitar) => {
      const leitor = new FileReader();
      leitor.onload = () => resolver(String(leitor.result));
      leitor.onerror = () => rejeitar(new Error("Não foi possível ler a imagem."));
      leitor.readAsDataURL(this.arquivo);
    });
  }

  private async reduzir(dataUrl: string): Promise<string> {
    const imagem = new Image();
    imagem.src = dataUrl;
    try {
      await imagem.decode();
    } catch {
      throw new Error("Não foi possível abrir a imagem. Tente outro arquivo.");
    }

    const escala = Math.min(1, ArquivoDeLogo.LADO_MAXIMO / Math.max(imagem.naturalWidth, imagem.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(imagem.naturalWidth * escala));
    canvas.height = Math.max(1, Math.round(imagem.naturalHeight * escala));
    canvas.getContext("2d")?.drawImage(imagem, 0, 0, canvas.width, canvas.height);

    // WEBP mantém a transparência e fica bem menor que PNG; sem suporte, o navegador devolve PNG.
    return canvas.toDataURL("image/webp", 0.9);
  }
}
