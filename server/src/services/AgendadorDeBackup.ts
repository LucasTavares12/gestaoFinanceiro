import { BackupService } from "./BackupService";

/**
 * Faz o backup diário automático enquanto o servidor está no ar: confere ao subir
 * e depois de hora em hora se o backup do dia já existe (se o servidor ficou
 * desligado, o backup sai assim que ele voltar). Desliga com BACKUP_AUTOMATICO=false.
 */
export class AgendadorDeBackup {
  private static readonly INTERVALO_MS = 60 * 60 * 1000; // 1 hora
  private static readonly ESPERA_INICIAL_MS = 15 * 1000; // deixa o servidor subir antes

  constructor(private readonly servico = new BackupService()) {}

  public static estaLigado(): boolean {
    return (process.env.BACKUP_AUTOMATICO ?? "true").toLowerCase() !== "false";
  }

  public iniciar(): void {
    setTimeout(() => this.conferir(), AgendadorDeBackup.ESPERA_INICIAL_MS).unref();
    setInterval(() => this.conferir(), AgendadorDeBackup.INTERVALO_MS).unref();
    console.log(`Backup automático diário ligado (pasta: ${this.servico.getPasta()}).`);
  }

  private async conferir(): Promise<void> {
    try {
      const caminho = await this.servico.garantirBackupDeHoje();
      if (caminho) {
        console.log(`Backup do dia salvo em ${caminho}`);
      }
    } catch (erro) {
      // Banco fora do ar, pasta sem permissão...: tenta de novo na próxima hora.
      console.error("Falha no backup automático:", erro);
    }
  }
}
