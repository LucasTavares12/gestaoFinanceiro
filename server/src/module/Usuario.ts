import { ErroDeValidacao } from "../erros/ErroDeValidacao";
import { PerfilDeAcesso } from "./PerfilDeAcesso";
import { SenhaProtegida } from "./SenhaProtegida";

export interface DadosDoUsuario {
  id: number | null;
  nome: string;
  email: string;
  senhaHash: string;
  perfil: PerfilDeAcesso;
  criadoEm: Date | null;
}

/**
 * Conta que entra no sistema com e-mail e senha (master ou gerente).
 * Guarda só o hash da senha, e nunca o expõe no `toJSON`.
 */
export class Usuario {
  private static readonly FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  private readonly id: number | null;
  private readonly nome: string;
  private readonly email: string;
  private senhaHash: string;
  private readonly perfil: PerfilDeAcesso;
  private readonly criadoEm: Date | null;

  private constructor(dados: DadosDoUsuario) {
    this.id = dados.id;
    this.nome = dados.nome;
    this.email = dados.email;
    this.senhaHash = dados.senhaHash;
    this.perfil = dados.perfil;
    this.criadoEm = dados.criadoEm;
  }

  /** Conta nova: valida nome, e-mail e senha, e já guarda a senha como hash. */
  public static async criar(nome: unknown, email: unknown, senha: unknown, perfil: unknown): Promise<Usuario> {
    const nomeValido = Usuario.validarNome(nome);
    const emailValido = Usuario.normalizarEmail(email);
    const perfilValido = PerfilDeAcesso.deCodigo(perfil);
    return new Usuario({
      id: null,
      nome: nomeValido,
      email: emailValido,
      senhaHash: await SenhaProtegida.gerar(senha),
      perfil: perfilValido,
      criadoEm: null,
    });
  }

  public static restaurar(dados: DadosDoUsuario): Usuario {
    return new Usuario(dados);
  }

  /** E-mail como é guardado: sem espaços e em minúsculas (o login não diferencia maiúsculas). */
  public static normalizarEmail(email: unknown): string {
    const texto = String(email ?? "").trim().toLowerCase();
    if (!Usuario.FORMATO_EMAIL.test(texto) || texto.length > 255) {
      throw new ErroDeValidacao("Informe um e-mail válido.");
    }
    return texto;
  }

  public senhaConfere(senha: unknown): Promise<boolean> {
    return SenhaProtegida.confere(senha, this.senhaHash);
  }

  public async redefinirSenha(novaSenha: unknown): Promise<void> {
    this.senhaHash = await SenhaProtegida.gerar(novaSenha);
  }

  public getId(): number | null {
    return this.id;
  }

  public getNome(): string {
    return this.nome;
  }

  public getEmail(): string {
    return this.email;
  }

  public getSenhaHash(): string {
    return this.senhaHash;
  }

  public getPerfil(): PerfilDeAcesso {
    return this.perfil;
  }

  public getCriadoEm(): Date | null {
    return this.criadoEm;
  }

  public toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      email: this.email,
      perfil: this.perfil.getCodigo(),
      perfilNome: this.perfil.getNome(),
      criadoEm: this.criadoEm,
    };
  }

  private static validarNome(nome: unknown): string {
    const texto = String(nome ?? "").trim();
    if (texto.length < 2 || texto.length > 100) {
      throw new ErroDeValidacao("Informe o nome (de 2 a 100 caracteres).");
    }
    return texto;
  }
}
