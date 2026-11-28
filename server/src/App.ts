import express, { Express } from "express";
import cors from "cors";
import { HealthController } from "./controllers/HealthController";
import { ErrorHandlerMiddleware } from "./middlewares/ErrorHandlerMiddleware";

/**
 * Classe responsável por montar a aplicação Express: middlewares, rotas
 * e o próprio servidor HTTP. Novos controllers (Venda, Fechamento do dia...)
 * serão registrados em `configurarRotas()` à medida que forem criados.
 */
export class App {
  private static readonly PORTA_PADRAO = 3000;

  private readonly app: Express;
  private readonly healthController = new HealthController();
  private readonly errorHandlerMiddleware = new ErrorHandlerMiddleware();

  constructor() {
    this.app = express();

    this.configurarMiddlewares();
    this.configurarRotas();
    this.configurarTratamentoDeErros();
  }

  private configurarMiddlewares(): void {
    this.app.use(cors());
    this.app.use(express.json());
  }

  private configurarRotas(): void {
    this.app.get("/health", (req, res) => this.healthController.check(req, res));
    this.app.get("/health/db", (req, res) => this.healthController.checkDatabase(req, res));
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
