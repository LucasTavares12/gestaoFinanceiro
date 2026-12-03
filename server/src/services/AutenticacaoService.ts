import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { ErroAutenticacao } from "../erros/ErroAutenticacao";
import { ErroDeConflito } from "../erros/ErroDeConflito";
import { PerfilDeAcesso } from "../module/PerfilDeAcesso";
import { Usuario } from "../module/Usuario";
import { UsuarioRepository } from "../repositories/UsuarioRepository";

interface ConteudoToken {
  usuarioId: number;
  nome: string;
  email: string;
  perfil: string;
  expiraEm: number; // timestamp em milissegundos
}

/**
 * Login das contas (master e gerente). O login devolve um token assinado com HMAC:
 * o servidor não guarda sessão, só confere a assinatura e a validade em cada requisição.
 * Também cuida do primeiro acesso: enquanto não existe nenhuma conta, permite criar
 * a primeira, que é sempre master.
 */
export class AutenticacaoService {
  private static readonly DURACAO_TOKEN_MS = 12 * 60 * 60 * 1000; // 12 horas
  private static readonly TAMANHO_MINIMO_SEGREDO = 32;
  /** Valores de exemplo/desenvolvimento: conhecidos por qualquer um que leia o projeto. */
  private static readonly SEGREDOS_DE_EXEMPLO = ["gere-um-texto-aleatorio-longo", "segredo-de-desenvolvimento"];

  private readonly segredo: string;

  constructor(private readonly repositorio = new UsuarioRepository()) {
    this.segredo = AutenticacaoService.lerSegredo(process.env.TOKEN_SEGREDO);
  }

  /**
   * Segredo que assina os tokens de login (TOKEN_SEGREDO no .env).
   *  - Sem segredo: gera um a cada inicialização (funciona, mas os logins caem a cada reinício).
   *  - Segredo de exemplo ou curto: qualquer um poderia forjar um login. Em produção
   *    (NODE_ENV=production) o servidor nem sobe; fora dela, só avisa.
   */
  public static lerSegredo(valor: string | undefined): string {
    const segredo = (valor ?? "").trim();
    if (!segredo) {
      console.warn(
        "[aviso] TOKEN_SEGREDO não configurado: os logins vão expirar sempre que o servidor reiniciar. " +
          "Gere um com `npm run gerar-segredo` e coloque no .env."
      );
      return randomBytes(32).toString("hex");
    }
    const fraco =
      AutenticacaoService.SEGREDOS_DE_EXEMPLO.includes(segredo) ||
      segredo.length < AutenticacaoService.TAMANHO_MINIMO_SEGREDO;
    if (fraco) {
      const mensagem =
        `TOKEN_SEGREDO fraco (valor de exemplo ou com menos de ${AutenticacaoService.TAMANHO_MINIMO_SEGREDO} caracteres): ` +
        "qualquer um poderia forjar um login. Gere um com `npm run gerar-segredo`.";
      if (process.env.NODE_ENV === "production") {
        throw new Error(mensagem);
      }
      console.warn(`[aviso] ${mensagem}`);
    }
    return segredo;
  }

  /** true enquanto não existe nenhuma conta: a tela de login oferece criar a conta master. */
  public async precisaDeConfiguracaoInicial(): Promise<boolean> {
    return (await this.repositorio.contar()) === 0;
  }

  public async criarMasterInicial(nome: unknown, email: unknown, senha: unknown): Promise<string> {
    if (!(await this.precisaDeConfiguracaoInicial())) {
      throw new ErroDeConflito("O sistema já tem uma conta master. Entre com e-mail e senha.");
    }
    const master = await this.repositorio.salvar(
      await Usuario.criar(nome, email, senha, PerfilDeAcesso.MASTER.getCodigo())
    );
    return this.gerarTokenPara(master);
  }

  /** Confere e-mail e senha e, se estiverem corretos, devolve um token novo. */
  public async entrar(email: unknown, senha: unknown): Promise<string> {
    const emailTexto = String(email ?? "").trim().toLowerCase();
    const usuario = emailTexto ? await this.repositorio.buscarPorEmail(emailTexto) : null;

    // Mesma mensagem para e-mail inexistente e senha errada, para não revelar quais e-mails têm conta.
    if (!usuario || !(await usuario.senhaConfere(senha))) {
      throw new ErroAutenticacao("E-mail ou senha inválidos.");
    }
    return this.gerarTokenPara(usuario);
  }

  /**
   * Conta dona do token, ou null se o token for inválido, tiver expirado ou a conta
   * tiver sido excluída. A conta vem do banco a cada requisição, então excluir um
   * usuário corta o acesso dele na hora.
   */
  public async usuarioDaSessao(token: string): Promise<Usuario | null> {
    const conteudo = this.lerToken(token);
    return conteudo ? this.repositorio.buscarPorId(conteudo.usuarioId) : null;
  }

  private gerarTokenPara(usuario: Usuario): string {
    const conteudo: ConteudoToken = {
      usuarioId: usuario.getId() as number,
      nome: usuario.getNome(),
      email: usuario.getEmail(),
      perfil: usuario.getPerfil().getCodigo(),
      expiraEm: Date.now() + AutenticacaoService.DURACAO_TOKEN_MS,
    };
    const codificado = Buffer.from(JSON.stringify(conteudo)).toString("base64url");
    return `${codificado}.${this.assinar(codificado)}`;
  }

  /** Conteúdo do token, se ele foi emitido por este servidor e ainda não expirou. */
  private lerToken(token: string): ConteudoToken | null {
    const [codificado, assinatura] = token.split(".");
    if (!codificado || !assinatura) {
      return null;
    }

    const recebida = Buffer.from(assinatura);
    const esperada = Buffer.from(this.assinar(codificado));
    if (recebida.length !== esperada.length || !timingSafeEqual(recebida, esperada)) {
      return null;
    }

    try {
      const conteudo = JSON.parse(Buffer.from(codificado, "base64url").toString("utf8")) as ConteudoToken;
      const valido =
        typeof conteudo.usuarioId === "number" &&
        typeof conteudo.expiraEm === "number" &&
        conteudo.expiraEm > Date.now();
      return valido ? conteudo : null;
    } catch {
      return null;
    }
  }

  private assinar(texto: string): string {
    return createHmac("sha256", this.segredo).update(texto).digest("base64url");
  }
}
