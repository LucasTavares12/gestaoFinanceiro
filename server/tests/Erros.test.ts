import { test } from "node:test";
import assert from "node:assert/strict";
import { ErroDaAplicacao } from "../src/erros/ErroDaAplicacao";
import { ErroDeValidacao } from "../src/erros/ErroDeValidacao";
import { ErroNaoEncontrado } from "../src/erros/ErroNaoEncontrado";
import { ErroDeConflito } from "../src/erros/ErroDeConflito";

test("cada tipo de erro carrega o seu status HTTP", () => {
  assert.equal(new ErroDeValidacao("x").status, 400);
  assert.equal(new ErroNaoEncontrado("x").status, 404);
  assert.equal(new ErroDeConflito("x").status, 409);
});

test("todos os erros da aplicação herdam de ErroDaAplicacao e guardam a mensagem", () => {
  const erro = new ErroDeValidacao("Valor da venda inválido.");
  assert.ok(erro instanceof ErroDaAplicacao);
  assert.equal(erro.message, "Valor da venda inválido.");
  assert.equal(erro.name, "ErroDeValidacao");
});
