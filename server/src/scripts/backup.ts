import "dotenv/config";
import { Database } from "../database/Database";
import { BackupService } from "../services/BackupService";

// Backup manual: `npm run backup` (desenvolvimento) ou `npm run backup:prod` (depois do build).
new BackupService()
  .salvar()
  .then(async (caminho) => {
    console.log(`Backup salvo em ${caminho}`);
    await Database.getInstancia().getPool().end();
  })
  .catch((erro) => {
    console.error("Não foi possível fazer o backup:", erro);
    process.exit(1);
  });
