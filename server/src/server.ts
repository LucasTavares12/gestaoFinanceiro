import "dotenv/config";
import { App } from "./App";
import { AgendadorDeBackup } from "./services/AgendadorDeBackup";

// Ponto de entrada: cria a aplicação, sobe o servidor e liga o backup diário.
new App().iniciar(App.portaConfigurada());
if (AgendadorDeBackup.estaLigado()) {
  new AgendadorDeBackup().iniciar();
}
