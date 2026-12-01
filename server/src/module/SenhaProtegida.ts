import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { ErroDeValidacao } from "../erros/ErroDeValidacao";

const scryptAsync = promisify(scrypt) as (senha: string, sal: Buffer, tamanho: number) => Promise<Buffer>;

/**
 * Transforma a senha em um hash (scrypt com sal aleatório) antes de ir para o banco.
 * A senha em si nunca é guardada: no login, o hash da senha digitada é comparado ao salvo.
 * Formato guardado: "scrypt$<sal em hex>$<hash em hex>".
 */
export class SenhaProtegida {
  public static readonly TAMANHO_MINIMO = 6;
  private static readonly TAMANHO_MAXIMO = 128;
  private static readonly TAMANHO_HASH = 64;

  public static async gerar(senha: unknown): Promise<string> {
    const texto = typeof senha === "string" ? senha : "";
    if (texto.length < SenhaProtegida.TAMANHO_MINIMO) {
      throw new ErroDeValidacao(`A senha precisa ter pelo menos ${SenhaProtegida.TAMANHO_MINIMO} caracteres.`);
    }
    if (texto.length > SenhaProtegida.TAMANHO_MAXIMO) {
      throw new ErroDeValidacao("Senha longa demais.");
    }
    const sal = randomBytes(16);
    const hash = await scryptAsync(texto, sal, SenhaProtegida.TAMANHO_HASH);
    return `scrypt$${sal.toString("hex")}$${hash.toString("hex")}`;
  }

  public static async confere(senha: unknown, guardado: string): Promise<boolean> {
    const [algoritmo, salHex, hashHex] = guardado.split("$");
    if (algoritmo !== "scrypt" || !salHex || !hashHex || typeof senha !== "string") {
      return false;
    }
    const esperado = Buffer.from(hashHex, "hex");
    const calculado = await scryptAsync(senha, Buffer.from(salHex, "hex"), esperado.length);
    return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
  }
}
