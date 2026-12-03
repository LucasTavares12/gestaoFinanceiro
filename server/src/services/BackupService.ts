import { mkdir, readdir, rm, writeFile } from "fs/promises";
import path from "path";
import { ArquivoDeBackup } from "../module/ArquivoDeBackup";
import { RelogioDaLoja } from "../module/RelogioDaLoja";
import { BackupRepository } from "../repositories/BackupRepository";

/**
 * Backups do banco:
 *  - automático: uma vez por dia (o agendador chama `garantirBackupDeHoje`);
 *  - manual: `npm run backup`;
 *  - pelo painel: o master baixa uma cópia na hora (bom para guardar fora do servidor).
 * Os arquivos ficam em BACKUP_PASTA (padrão: server/backups) e só os BACKUP_MANTER
 * mais recentes são mantidos (padrão: 30).
 */
export class BackupService {
  private static readonly MANTER_PADRAO = 30;

  constructor(
    private readonly repositorio = new BackupRepository(),
    private readonly pasta = path.resolve(process.env.BACKUP_PASTA || "backups"),
    private readonly manter = Number(process.env.BACKUP_MANTER) || BackupService.MANTER_PADRAO
  ) {}

  /** Cópia do banco agora, sem salvar em disco (para o download pelo painel). */
  public async gerar(agora: Date = new Date()): Promise<{ nome: string; sql: string }> {
    const arquivo = ArquivoDeBackup.novo(RelogioDaLoja.hoje(agora), BackupService.horaDaLoja(agora));
    return { nome: arquivo.getNome(), sql: await this.repositorio.gerarSql(agora) };
  }

  /** Gera e salva um backup na pasta; apaga os antigos além do limite. Devolve o caminho. */
  public async salvar(agora: Date = new Date()): Promise<string> {
    const { nome, sql } = await this.gerar(agora);
    await mkdir(this.pasta, { recursive: true });
    const caminho = path.join(this.pasta, nome);
    await writeFile(caminho, sql, "utf8");
    await this.apagarAntigos();
    return caminho;
  }

  /** Faz o backup do dia se ainda não existe; `null` se já existia. */
  public async garantirBackupDeHoje(agora: Date = new Date()): Promise<string | null> {
    const nomes = await this.arquivosDaPasta();
    if (ArquivoDeBackup.existeDoDia(nomes, RelogioDaLoja.hoje(agora))) {
      return null;
    }
    return this.salvar(agora);
  }

  public getPasta(): string {
    return this.pasta;
  }

  private async apagarAntigos(): Promise<void> {
    for (const nome of ArquivoDeBackup.paraApagar(await this.arquivosDaPasta(), this.manter)) {
      await rm(path.join(this.pasta, nome), { force: true });
    }
  }

  private async arquivosDaPasta(): Promise<string[]> {
    try {
      return await readdir(this.pasta);
    } catch {
      return []; // pasta ainda não existe
    }
  }

  /** HHMM no fuso da loja (para o nome do arquivo). */
  private static horaDaLoja(agora: Date): string {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: RelogioDaLoja.fuso(),
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .format(agora)
      .replace(":", "");
  }
}
