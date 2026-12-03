import { SessaoUsuario } from "./SessaoUsuario";

/**
 * Classe base para os serviços de acesso à API. Cada serviço de recurso
 * (VendaService, RelatorioService...) estende esta classe e ganha
 * os verbos HTTP já prontos, sem repetir a lógica de fetch/erro/login.
 */
export abstract class ApiClient {
  private static readonly URL_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000";

  protected async get<T>(caminho: string): Promise<T> {
    return this.requisitar<T>(caminho, { method: "GET" });
  }

  protected async post<T>(caminho: string, corpo: unknown): Promise<T> {
    return this.requisitar<T>(caminho, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
  }

  protected async put<T>(caminho: string, corpo: unknown): Promise<T> {
    return this.requisitar<T>(caminho, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
  }

  /** DELETE; `T` = o que o servidor devolve depois de apagar (padrão: nada). */
  protected async excluir<T = void>(caminho: string): Promise<T> {
    return this.requisitar<T>(caminho, { method: "DELETE" });
  }

  /** GET de um arquivo (ex: backup): devolve o conteúdo e o nome que o servidor sugeriu. */
  protected async baixar(caminho: string): Promise<{ arquivo: Blob; nome: string }> {
    const resposta = await this.enviar(caminho, { method: "GET" });
    if (!resposta.ok) {
      const dados = await resposta.json().catch(() => ({}));
      throw new Error(dados.erro || "Erro ao comunicar com o servidor.");
    }
    const disposicao = resposta.headers.get("Content-Disposition") ?? "";
    const nome = /filename="?([^";]+)"?/.exec(disposicao)?.[1] ?? "arquivo";
    return { arquivo: await resposta.blob(), nome };
  }

  private async enviar(caminho: string, opcoes: RequestInit): Promise<Response> {
    const token = SessaoUsuario.getToken();
    const headers = new Headers(opcoes.headers);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let resposta: Response;
    try {
      resposta = await fetch(`${ApiClient.URL_BASE}${caminho}`, { ...opcoes, headers });
    } catch {
      throw new Error("Sem conexão com o servidor. Confira a internet e tente de novo.");
    }

    // Token recusado (expirou ou a conta foi excluída): volta para o login.
    if (resposta.status === 401 && token && caminho !== "/login") {
      SessaoUsuario.encerrar();
      window.location.assign("/entrar");
    }
    return resposta;
  }

  private async requisitar<T>(caminho: string, opcoes: RequestInit): Promise<T> {
    const resposta = await this.enviar(caminho, opcoes);

    if (resposta.status === 204) {
      return undefined as T;
    }

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(dados.erro || "Erro ao comunicar com o servidor.");
    }

    return dados as T;
  }
}
