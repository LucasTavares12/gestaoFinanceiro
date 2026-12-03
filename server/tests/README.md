# Testes do server

Testes automatizados das classes do back-end, usando o executor de testes nativo do Node (`node:test`) com o `tsx` para rodar TypeScript direto, sem compilar.

## Como rodar

```bash
cd server
npm test              # roda todos os testes
npm run test:coverage # roda e mostra a cobertura de src/module e src/erros
```

Os testes não precisam do banco de dados: testam as classes isoladas.

## Arquivos

| Arquivo | O que testa |
|---|---|
| `Erros.test.ts` | Hierarquia de erros: cada tipo tem o seu status HTTP e herda de `ErroDaAplicacao`. |
| `Venda.test.ts` | Regras da venda: valor positivo e em centavos, forma de pagamento válida, observação, correção. |
| `DatasEMeses.test.ts` | `DataDaVenda`, `MesReferencia` e o `RelogioDaLoja` (dia certo no fuso de Brasília). |
| `Relatorios.test.ts` | `ResumoDeVendas` (somas exatas, por forma, ticket médio) e `RelatorioMensal`. |
| `Usuario.test.ts` | Contas: hash da senha, login, validações e níveis de acesso. |
| `Segredo.test.ts` | Conferência do `TOKEN_SEGREDO` (ausente, fraco, produção). |
| `Backup.test.ts` | Nome dos arquivos de backup e quais apagar (mantém os N mais recentes). |
| `Desfazer.test.ts` | Janela de 2 minutos para desfazer uma venda pelo balcão, com código de uso único. |
| `Meta.test.ts` | Meta do mês: progresso, quanto falta e quanto vender por dia. |
| `Historico.test.ts` | Período do histórico (30 dias), ordem das vendas e `somarDias`. |
| `Troco.test.ts` | Troco da venda em dinheiro: opcional, em dinheiro ou Pix, e a soma das saídas nos relatórios. |
| `Personalizacao.test.ts` | Logo e cores: padrão, formato das cores, contraste mínimo entre texto e fundo, validação da logo. |

## Como escrever um teste novo

Crie um arquivo `NomeDaClasse.test.ts` nesta pasta:

```ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { MinhaClasse } from "../src/module/MinhaClasse";

test("descreve o comportamento esperado", () => {
  assert.equal(new MinhaClasse().fazAlgo(), "resultado");
});
```

O `npm test` encontra sozinho todos os arquivos `*.test.ts` desta pasta.
