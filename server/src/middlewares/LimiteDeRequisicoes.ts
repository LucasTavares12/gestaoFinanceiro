import { Request, Response, NextFunction } from "express";

/**
 * Limita quantas vezes o mesmo endereço (IP) pode chamar uma rota por minuto.
 * Usado no login (contra tentativas de adivinhar senha) e no lançamento de
 * vendas, que é público (contra envios em massa). Guarda a contagem em memória.
 */
export class LimiteDeRequisicoes {
  private static readonly JANELA_MS = 60 * 1000;

  private readonly contagens = new Map<string, { quantidade: number; inicio: number }>();

  constructor(
    private readonly maximoPorMinuto: number,
    private readonly mensagem: string
  ) {}

  public verificar(req: Request, res: Response, next: NextFunction): void {
    const agora = Date.now();
    const chave = req.ip ?? "desconhecido";
    const atual = this.contagens.get(chave);

    if (!atual || agora - atual.inicio >= LimiteDeRequisicoes.JANELA_MS) {
      this.contagens.set(chave, { quantidade: 1, inicio: agora });
      this.limparAntigos(agora);
      next();
      return;
    }

    atual.quantidade += 1;
    if (atual.quantidade > this.maximoPorMinuto) {
      res.status(429).json({ erro: this.mensagem });
      return;
    }
    next();
  }

  /** Esquece endereços cuja janela já passou, para o mapa não crescer para sempre. */
  private limparAntigos(agora: number): void {
    if (this.contagens.size < 1000) {
      return;
    }
    for (const [chave, contagem] of this.contagens) {
      if (agora - contagem.inicio >= LimiteDeRequisicoes.JANELA_MS) {
        this.contagens.delete(chave);
      }
    }
  }
}
