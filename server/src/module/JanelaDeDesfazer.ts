import { randomBytes, timingSafeEqual } from "crypto";

interface Pendente {
  codigo: string;
  expiraEm: number;
}

/**
 * Permite desfazer uma venda logo depois de lançada no balcão (que não tem login).
 * Ao registrar, a venda ganha um código secreto de uso único, que só o aparelho que
 * lançou recebe. Com ele, dá para desfazer durante alguns minutos; depois disso
 * (ou sem o código), só o master corrige pelo painel.
 * Fica em memória: se o servidor reiniciar, as vendas recentes só podem ser corrigidas no painel.
 */
export class JanelaDeDesfazer {
  public static readonly DURACAO_MS = 2 * 60 * 1000; // 2 minutos

  private readonly pendentes = new Map<number, Pendente>();

  /** Abre a janela para a venda `id`; devolve o código e até quando ele vale. */
  public abrir(id: number, agora: number = Date.now()): { codigo: string; ate: string } {
    this.limparVencidos(agora);
    const codigo = randomBytes(18).toString("base64url");
    const expiraEm = agora + JanelaDeDesfazer.DURACAO_MS;
    this.pendentes.set(id, { codigo, expiraEm });
    return { codigo, ate: new Date(expiraEm).toISOString() };
  }

  /** Confere o código e, se valer, fecha a janela (uso único). */
  public consumir(id: number, codigo: unknown, agora: number = Date.now()): boolean {
    const pendente = this.pendentes.get(id);
    if (!pendente || pendente.expiraEm < agora || typeof codigo !== "string") {
      return false;
    }
    const esperado = Buffer.from(pendente.codigo);
    const recebido = Buffer.from(codigo);
    if (esperado.length !== recebido.length || !timingSafeEqual(esperado, recebido)) {
      return false;
    }
    this.pendentes.delete(id);
    return true;
  }

  /** A venda foi corrigida ou apagada pelo painel: não dá mais para desfazer pelo balcão. */
  public fechar(id: number): void {
    this.pendentes.delete(id);
  }

  private limparVencidos(agora: number): void {
    for (const [id, pendente] of this.pendentes) {
      if (pendente.expiraEm < agora) {
        this.pendentes.delete(id);
      }
    }
  }
}
