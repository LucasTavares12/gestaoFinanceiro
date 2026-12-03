/**
 * Nome e data dos arquivos de backup do banco: "gestaofinanceiro-AAAA-MM-DD-HHMM.sql".
 * A data no nome é o dia da loja (o mesmo das vendas), assim dá para saber se o
 * backup de hoje já foi feito e quais arquivos são antigos demais.
 */
export class ArquivoDeBackup {
  private static readonly PREFIXO = "gestaofinanceiro-";
  private static readonly FORMATO = /^gestaofinanceiro-(\d{4}-\d{2}-\d{2})-(\d{4})\.sql$/;

  private constructor(
    private readonly nome: string,
    private readonly dia: string
  ) {}

  /** Arquivo novo para o dia `dia` (AAAA-MM-DD) e a hora `hora` (HHMM). */
  public static novo(dia: string, hora: string): ArquivoDeBackup {
    return new ArquivoDeBackup(`${ArquivoDeBackup.PREFIXO}${dia}-${hora}.sql`, dia);
  }

  /** Lê o nome de um arquivo da pasta; `null` se não for um backup deste sistema. */
  public static doNome(nome: string): ArquivoDeBackup | null {
    const encontrado = ArquivoDeBackup.FORMATO.exec(nome);
    return encontrado ? new ArquivoDeBackup(nome, encontrado[1]) : null;
  }

  /**
   * Dos arquivos de backup da pasta, quais apagar para ficar só com os `manter` mais
   * recentes (o nome ordena pela data e hora). Outros arquivos da pasta nunca entram.
   */
  public static paraApagar(nomes: readonly string[], manter: number): string[] {
    const backups = nomes
      .map((nome) => ArquivoDeBackup.doNome(nome))
      .filter((arquivo): arquivo is ArquivoDeBackup => arquivo !== null)
      .map((arquivo) => arquivo.getNome())
      .sort()
      .reverse();
    return backups.slice(Math.max(manter, 1));
  }

  /** Já existe um backup do dia `dia` entre estes arquivos? */
  public static existeDoDia(nomes: readonly string[], dia: string): boolean {
    return nomes.some((nome) => ArquivoDeBackup.doNome(nome)?.getDia() === dia);
  }

  public getNome(): string {
    return this.nome;
  }

  public getDia(): string {
    return this.dia;
  }
}
