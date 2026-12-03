/** Entrega um arquivo gerado no navegador (relatório, backup) para a pessoa salvar. */
export class Download {
  public static salvar(arquivo: Blob, nome: string): void {
    const endereco = URL.createObjectURL(arquivo);
    const link = document.createElement("a");
    link.href = endereco;
    link.download = nome;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Dá tempo do navegador começar o download antes de liberar a memória.
    setTimeout(() => URL.revokeObjectURL(endereco), 30_000);
  }
}
