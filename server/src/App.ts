import express, { Express } from "express";
import cors from "cors";
import { HealthController } from "./controllers/HealthController";
import { VendaController } from "./controllers/VendaController";
import { RelatorioController } from "./controllers/RelatorioController";
import { AutenticacaoController } from "./controllers/AutenticacaoController";
import { UsuarioController } from "./controllers/UsuarioController";
import { PersonalizacaoController } from "./controllers/PersonalizacaoController";
import { BackupController } from "./controllers/BackupController";
import { MetaController } from "./controllers/MetaController";
import { TaxaController } from "./controllers/TaxaController";
import { ErrorHandlerMiddleware } from "./middlewares/ErrorHandlerMiddleware";
import { AutenticacaoMiddleware } from "./middlewares/AutenticacaoMiddleware";
import { LimiteDeRequisicoes } from "./middlewares/LimiteDeRequisicoes";
import { AutenticacaoService } from "./services/AutenticacaoService";

/**
 * Classe responsável por montar a aplicação Express: middlewares, rotas
 * e o próprio servidor HTTP.
 *
 * Rotas públicas: lançar venda (tela do balcão), login e primeiro acesso.
 * Rotas do painel (com login): relatórios e dashboard (master e gerente);
 * corrigir/apagar vendas, gerenciar usuários e personalizar logo e cores (só master).
 * A personalização é lida sem login, porque o balcão também mostra a logo e as cores;
 * as taxas do cartão também, porque o balcão simula o parcelamento no crédito.
 */
export class App {
  private static readonly PORTA_PADRAO = 3000;

  private readonly app: Express;
  private readonly healthController = new HealthController();
  private readonly vendaController = new VendaController();
  private readonly relatorioController = new RelatorioController();
  private readonly usuarioController = new UsuarioController();
  private readonly personalizacaoController = new PersonalizacaoController();
  private readonly backupController = new BackupController();
  private readonly metaController = new MetaController();
  private readonly taxaController = new TaxaController();
  private readonly errorHandlerMiddleware = new ErrorHandlerMiddleware();

  // Controller de login e middleware compartilham o mesmo serviço (mesmo segredo de assinatura).
  private readonly autenticacaoService = new AutenticacaoService();
  private readonly autenticacaoController = new AutenticacaoController(this.autenticacaoService);
  private readonly autenticacaoMiddleware = new AutenticacaoMiddleware(this.autenticacaoService);

  private readonly limiteDeLogin = new LimiteDeRequisicoes(
    10,
    "Muitas tentativas de login. Aguarde um minuto e tente de novo."
  );
  private readonly limiteDeVendas = new LimiteDeRequisicoes(
    60,
    "Muitas vendas enviadas em pouco tempo. Aguarde um minuto e tente de novo."
  );

  /** Colocado antes do handler nas rotas que exigem login. */
  private readonly exigirLogin: express.RequestHandler = (req, res, next) =>
    this.autenticacaoMiddleware.verificar(req, res, next);

  /** Depois de `exigirLogin`: só a conta master. */
  private readonly soMaster: express.RequestHandler = (req, res, next) =>
    this.autenticacaoMiddleware.exigirAcessoTotal(req, res, next);

  constructor() {
    this.app = express();

    this.configurarMiddlewares();
    this.configurarRotas();
    this.configurarTratamentoDeErros();
  }

  private configurarMiddlewares(): void {
    // Expõe o nome do arquivo nos downloads (backup): sem isso o navegador esconde o cabeçalho do painel.
    this.app.use(cors({ exposedHeaders: ["Content-Disposition"] }));
    // A personalização leva a logo em base64: limite maior só nesta rota (as outras ficam com o padrão de 100 KB).
    this.app.use("/personalizacao", express.json({ limit: "1mb" }));
    this.app.use(express.json());
  }

  private configurarRotas(): void {
    this.app.get("/health", (req, res) => this.healthController.check(req, res));
    this.app.get("/health/db", (req, res) => this.healthController.checkDatabase(req, res));

    this.configurarRotasDeAutenticacao();
    this.configurarRotasDeVendas();
    this.configurarRotasDeRelatorios();
    this.configurarRotasDeUsuarios();
    this.configurarRotasDePersonalizacao();

    // Meta de vendas do mês (só master define; o dashboard mostra para todos do painel).
    this.app.put("/metas/:mes", this.exigirLogin, this.soMaster, (req, res) => this.metaController.definir(req, res));
    this.app.delete("/metas/:mes", this.exigirLogin, this.soMaster, (req, res) => this.metaController.remover(req, res));

    // Taxas do cartão no crédito: o balcão (sem login) lê para simular; só o master altera e liga/desliga.
    this.app.get("/taxas-cartao", (req, res) => this.taxaController.buscar(req, res));
    this.app.put("/taxas-cartao", this.exigirLogin, this.soMaster, (req, res) =>
      this.taxaController.salvarTaxas(req, res)
    );
    this.app.put("/taxas-cartao/simulacao", this.exigirLogin, this.soMaster, (req, res) =>
      this.taxaController.definirSimulacao(req, res)
    );

    // Cópia completa do banco para guardar fora do servidor (só master).
    this.app.get("/backup", this.exigirLogin, this.soMaster, (req, res) => this.backupController.baixar(req, res));
  }

  private configurarRotasDeAutenticacao(): void {
    const limite: express.RequestHandler = (req, res, next) => this.limiteDeLogin.verificar(req, res, next);

    this.app.post("/login", limite, (req, res) => this.autenticacaoController.entrar(req, res));
    this.app.get("/configuracao-inicial", (req, res) =>
      this.autenticacaoController.configuracaoInicial(req, res)
    );
    this.app.post("/configuracao-inicial", limite, (req, res) =>
      this.autenticacaoController.criarMasterInicial(req, res)
    );
    this.app.get("/sessao", this.exigirLogin, (req, res) => this.autenticacaoController.sessao(req, res));
  }

  private configurarRotasDeVendas(): void {
    const limite: express.RequestHandler = (req, res, next) => this.limiteDeVendas.verificar(req, res, next);

    // Público: é a tela do balcão, que os funcionários usam sem login.
    this.app.post("/vendas", limite, (req, res) => this.vendaController.registrar(req, res));
    // Público também: desfazer exige o código de uso único que só quem lançou recebeu (vale 2 min).
    this.app.post("/vendas/:id/desfazer", limite, (req, res) => this.vendaController.desfazer(req, res));

    this.app.get("/vendas", this.exigirLogin, (req, res) => this.vendaController.listar(req, res));
    this.app.get("/vendas/historico", this.exigirLogin, (req, res) => this.vendaController.historico(req, res));
    this.app.put("/vendas/:id", this.exigirLogin, this.soMaster, (req, res) =>
      this.vendaController.corrigir(req, res)
    );
    this.app.delete("/vendas/:id", this.exigirLogin, this.soMaster, (req, res) =>
      this.vendaController.excluir(req, res)
    );
  }

  private configurarRotasDeRelatorios(): void {
    this.app.get("/relatorios/dashboard", this.exigirLogin, (req, res) =>
      this.relatorioController.dashboard(req, res)
    );
    this.app.get("/relatorios/diario", this.exigirLogin, (req, res) =>
      this.relatorioController.diario(req, res)
    );
    this.app.get("/relatorios/mensal", this.exigirLogin, (req, res) =>
      this.relatorioController.mensal(req, res)
    );
  }

  private configurarRotasDeUsuarios(): void {
    this.app.get("/usuarios", this.exigirLogin, this.soMaster, (req, res) =>
      this.usuarioController.listar(req, res)
    );
    this.app.post("/usuarios", this.exigirLogin, this.soMaster, (req, res) =>
      this.usuarioController.criar(req, res)
    );
    this.app.put("/usuarios/:id/senha", this.exigirLogin, this.soMaster, (req, res) =>
      this.usuarioController.redefinirSenha(req, res)
    );
    this.app.delete("/usuarios/:id", this.exigirLogin, this.soMaster, (req, res) =>
      this.usuarioController.excluir(req, res)
    );
  }

  private configurarRotasDePersonalizacao(): void {
    // Público: o balcão (sem login) e a tela de login também mostram a logo e as cores.
    this.app.get("/personalizacao", (req, res) => this.personalizacaoController.buscar(req, res));
    this.app.put("/personalizacao", this.exigirLogin, this.soMaster, (req, res) =>
      this.personalizacaoController.salvar(req, res)
    );
  }

  /** Precisa ser registrado DEPOIS das rotas: só assim o Express sabe que é um error handler. */
  private configurarTratamentoDeErros(): void {
    this.app.use((erro: Error, req: express.Request, res: express.Response, next: express.NextFunction) =>
      this.errorHandlerMiddleware.tratar(erro, req, res, next)
    );
  }

  /** Porta do .env (PORT); sem ela, a 3000. */
  public static portaConfigurada(): number {
    return Number(process.env.PORT) || App.PORTA_PADRAO;
  }

  public getExpressApp(): Express {
    return this.app;
  }

  public iniciar(porta: number): void {
    this.app.listen(porta, () => {
      console.log(`Servidor rodando em http://localhost:${porta}`);
    });
  }
}
