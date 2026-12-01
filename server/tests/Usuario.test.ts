import { test } from "node:test";
import assert from "node:assert/strict";
import { Usuario } from "../src/module/Usuario";
import { PerfilDeAcesso } from "../src/module/PerfilDeAcesso";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";

test("cria a conta com e-mail normalizado e senha só como hash", async () => {
  const usuario = await Usuario.criar("Maria", "  Maria@Loja.com ", "segredo123", "MASTER");
  assert.equal(usuario.getEmail(), "maria@loja.com");
  assert.equal(usuario.getPerfil(), PerfilDeAcesso.MASTER);
  assert.notEqual(usuario.getSenhaHash(), "segredo123");
  assert.ok(usuario.getSenhaHash().startsWith("scrypt$"));
});

test("confere a senha certa e recusa a errada", async () => {
  const usuario = await Usuario.criar("Maria", "maria@loja.com", "segredo123", "GERENTE");
  assert.equal(await usuario.senhaConfere("segredo123"), true);
  assert.equal(await usuario.senhaConfere("Segredo123"), false);
  assert.equal(await usuario.senhaConfere(undefined), false);
});

test("redefinir senha troca o hash", async () => {
  const usuario = await Usuario.criar("Maria", "maria@loja.com", "segredo123", "GERENTE");
  await usuario.redefinirSenha("novaSenha!");
  assert.equal(await usuario.senhaConfere("segredo123"), false);
  assert.equal(await usuario.senhaConfere("novaSenha!"), true);
});

test("recusa nome, e-mail, senha curta e perfil inválidos", async () => {
  await assert.rejects(Usuario.criar("M", "maria@loja.com", "segredo123", "MASTER"), ErroDeValidacao);
  await assert.rejects(Usuario.criar("Maria", "maria", "segredo123", "MASTER"), ErroDeValidacao);
  await assert.rejects(Usuario.criar("Maria", "maria@loja.com", "123", "MASTER"), ErroDeValidacao);
  await assert.rejects(Usuario.criar("Maria", "maria@loja.com", "segredo123", "DONO"), ErroDeValidacao);
});

test("toJSON nunca expõe a senha", async () => {
  const json = await Usuario.criar("Maria", "maria@loja.com", "segredo123", "MASTER").then((u) => u.toJSON());
  assert.equal(JSON.stringify(json).includes("scrypt"), false);
  assert.equal(json.perfilNome, "Master");
});

test("só o master tem acesso total", () => {
  assert.equal(PerfilDeAcesso.MASTER.temAcessoTotal(), true);
  assert.equal(PerfilDeAcesso.GERENTE.temAcessoTotal(), false);
});
