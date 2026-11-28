import { useEffect, useState } from "react";
import { HealthService } from "../services/HealthService";

type EstadoDaApi = "verificando" | "conectado" | "sem-banco" | "fora-do-ar";

const MENSAGENS: Record<EstadoDaApi, string> = {
  verificando: "Verificando a conexão com o servidor...",
  conectado: "Servidor e banco de dados conectados.",
  "sem-banco": "Servidor no ar, mas sem conexão com o banco de dados.",
  "fora-do-ar": "Não foi possível falar com o servidor.",
};

/** Página inicial provisória: só confirma que client, server e banco estão ligados. */
export function InicioPage() {
  const [estado, setEstado] = useState<EstadoDaApi>("verificando");

  useEffect(() => {
    new HealthService()
      .verificarBanco()
      .then((conectado) => setEstado(conectado ? "conectado" : "sem-banco"))
      .catch(() => setEstado("fora-do-ar"));
  }, []);

  return (
    <main className="inicio">
      <h1>Gestão Financeira</h1>
      <p>O caderno de vendas da loja, agora no sistema.</p>
      <p className={`status status-${estado}`}>{MENSAGENS[estado]}</p>
    </main>
  );
}
