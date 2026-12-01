import { test } from "node:test";
import assert from "node:assert/strict";
import { CorDoSistema } from "../src/module/CorDoSistema";
import { LogoDoSistema } from "../src/module/LogoDoSistema";
import { Personalizacao } from "../src/module/Personalizacao";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";

const LOGO_PNG = "data:image/png;base64,iVBORw0KGgo=";

test("a personalização padrão é branco, preto e laranja, sem logo", () => {
  assert.deepEqual(Personalizacao.padrao().toJSON(), {
    corFundo: "#ffffff",
    corTexto: "#111111",
    corDestaque: "#fb7b04",
    logo: null,
  });
});

test("cor aceita #RRGGBB e #RGB e guarda sempre minúsculo com 6 dígitos", () => {
  assert.equal(CorDoSistema.deHex(" #fb7b04 ").getHex(), "#fb7b04");
  assert.equal(CorDoSistema.deHex("#fff").getHex(), "#ffffff");
  assert.throws(() => CorDoSistema.deHex("laranja"), ErroDeValidacao);
  assert.throws(() => CorDoSistema.deHex("#12345"), ErroDeValidacao);
  assert.throws(() => CorDoSistema.deHex(undefined), ErroDeValidacao);
});

test("contraste segue a WCAG: preto e branco = 21, cores iguais = 1", () => {
  const branco = CorDoSistema.deHex("#ffffff");
  const preto = CorDoSistema.deHex("#000000");
  assert.equal(Math.round(branco.contrasteCom(preto)), 21);
  assert.equal(preto.contrasteCom(branco), branco.contrasteCom(preto));
  assert.equal(branco.contrasteCom(branco), 1);
});

test("recusa texto ilegível sobre o fundo e destaque igual ao fundo", () => {
  assert.throws(() => Personalizacao.criar("#ffffff", "#eeeeee", "#fb7b04", null), ErroDeValidacao);
  assert.throws(() => Personalizacao.criar("#ffffff", "#111111", "#FFFFFF", null), ErroDeValidacao);
  const escuro = Personalizacao.criar("#111111", "#ffffff", "#fb7b04", null);
  assert.equal(escuro.getCorFundo().getHex(), "#111111");
});

test("logo é opcional e só aceita imagem em data URL de tamanho limitado", () => {
  assert.equal(Personalizacao.criar("#ffffff", "#111111", "#fb7b04", "").getLogo(), null);
  assert.equal(Personalizacao.criar("#ffffff", "#111111", "#fb7b04", LOGO_PNG).toJSON().logo, LOGO_PNG);

  assert.throws(() => LogoDoSistema.deDataUrl("https://site.com/logo.png"), ErroDeValidacao);
  assert.throws(() => LogoDoSistema.deDataUrl("data:text/html;base64,PGgxPg=="), ErroDeValidacao);
  const grande = "data:image/png;base64," + "A".repeat(LogoDoSistema.TAMANHO_MAXIMO);
  assert.throws(() => LogoDoSistema.deDataUrl(grande), ErroDeValidacao);
});
