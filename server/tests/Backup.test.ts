import { test } from "node:test";
import assert from "node:assert/strict";
import { ArquivoDeBackup } from "../src/module/ArquivoDeBackup";

test("nome do backup leva o dia e a hora da loja", () => {
  const arquivo = ArquivoDeBackup.novo("2026-12-02", "0915");
  assert.equal(arquivo.getNome(), "gestaofinanceiro-2026-12-02-0915.sql");
  assert.equal(ArquivoDeBackup.doNome(arquivo.getNome())?.getDia(), "2026-12-02");
  assert.equal(ArquivoDeBackup.doNome("outro-arquivo.sql"), null);
});

test("sabe se já existe o backup do dia", () => {
  const nomes = ["gestaofinanceiro-2026-12-01-2300.sql", "leia-me.txt"];
  assert.equal(ArquivoDeBackup.existeDoDia(nomes, "2026-12-01"), true);
  assert.equal(ArquivoDeBackup.existeDoDia(nomes, "2026-12-02"), false);
});

test("mantém só os N mais recentes e nunca apaga arquivos que não são backup", () => {
  const nomes = [
    "gestaofinanceiro-2026-11-30-0900.sql",
    "gestaofinanceiro-2026-12-02-0900.sql",
    "anotacoes.txt",
    "gestaofinanceiro-2026-12-01-0900.sql",
    "gestaofinanceiro-2026-12-01-1800.sql",
  ];
  assert.deepEqual(ArquivoDeBackup.paraApagar(nomes, 2), [
    "gestaofinanceiro-2026-12-01-0900.sql",
    "gestaofinanceiro-2026-11-30-0900.sql",
  ]);
  assert.deepEqual(ArquivoDeBackup.paraApagar(nomes, 10), []);
});
