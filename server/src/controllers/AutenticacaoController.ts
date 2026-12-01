import { Request, Response } from "express";
import { SessaoDaRequisicao } from "../middlewares/SessaoDaRequisicao";
import { AutenticacaoService } from "../services/AutenticacaoService";
import { Controlador } from "./Controlador";

/** Login, sessão e primeiro acesso (criação da conta master). */
export class AutenticacaoController extends Controlador {
  constructor(private readonly servico: AutenticacaoService) {
    super();
  }

  public async entrar(req: Request, res: Response): Promise<void> {
    try {
      const { email, senha } = req.body ?? {};
      res.json({ token: await this.servico.entrar(email, senha) });
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  /** GET /configuracao-inicial: diz se ainda falta criar a primeira conta. */
  public async configuracaoInicial(req: Request, res: Response): Promise<void> {
    try {
      res.json({ necessaria: await this.servico.precisaDeConfiguracaoInicial() });
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  public async criarMasterInicial(req: Request, res: Response): Promise<void> {
    try {
      const { nome, email, senha } = req.body ?? {};
      res.status(201).json({ token: await this.servico.criarMasterInicial(nome, email, senha) });
    } catch (erro) {
      this.responderErro(res, erro);
    }
  }

  /** GET /sessao: quem está logado (o painel usa para conferir o login e montar o menu). */
  public sessao(req: Request, res: Response): void {
    res.json(SessaoDaRequisicao.usuario(res));
  }
}
