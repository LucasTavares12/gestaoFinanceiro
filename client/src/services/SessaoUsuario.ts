import type { CodigoPerfil } from "./types";

interface ConteudoToken {
  usuarioId?: number;
  nome?: string;
  email?: string;
  perfil?: CodigoPerfil;
  expiraEm?: number;
}

/**
 * Guarda o token de login no navegador. É a única classe que sabe onde o token
 * fica salvo; o resto do sistema só pergunta se a sessão está ativa e quem está logado.
 * (Quem confere a assinatura do token é o servidor; aqui só lemos o conteúdo.)
 */
export class SessaoUsuario {
  private static readonly CHAVE = "gestao-financeira-token";

  public static salvar(token: string): void {
    try {
      localStorage.setItem(SessaoUsuario.CHAVE, token);
    } catch {
      // Navegador sem armazenamento (ex: modo privado restrito): o login vale só até recarregar.
    }
  }

  public static getToken(): string | null {
    try {
      return localStorage.getItem(SessaoUsuario.CHAVE);
    } catch {
      return null;
    }
  }

  public static encerrar(): void {
    try {
      localStorage.removeItem(SessaoUsuario.CHAVE);
    } catch {
      // nada a fazer
    }
  }

  public static estaAtiva(): boolean {
    const expiraEm = SessaoUsuario.lerConteudo()?.expiraEm;
    return typeof expiraEm === "number" && expiraEm > Date.now();
  }

  public static getId(): number | null {
    return SessaoUsuario.lerConteudo()?.usuarioId ?? null;
  }

  public static getNome(): string {
    return SessaoUsuario.lerConteudo()?.nome ?? "";
  }

  public static ehMaster(): boolean {
    return SessaoUsuario.lerConteudo()?.perfil === "MASTER";
  }

  private static lerConteudo(): ConteudoToken | null {
    const token = SessaoUsuario.getToken();
    if (!token) {
      return null;
    }
    try {
      const base64 = token.split(".")[0].replace(/-/g, "+").replace(/_/g, "/");
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes)) as ConteudoToken;
    } catch {
      return null; // token malformado
    }
  }
}
