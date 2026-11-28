# Garantia de Qualidade (QA) — Sistema de Gestão Financeira

Este documento reúne o trabalho de qualidade do projeto: o que é testado, como é testado, os casos de teste do **back-end** e do **front-end** e os defeitos encontrados.

---

## 1. Objetivo

Garantir que o sistema faça o que promete: cada venda lançada é guardada corretamente, o total do dia bate com a soma das vendas e o fechamento do caixa mostra os valores certos por forma de pagamento.

Também verificamos se o código respeita os princípios de POO, principalmente o **encapsulamento**: um objeto não deve deixar que alguém de fora coloque seus dados num estado inválido (ex: uma venda com valor negativo).

---

## 2. Escopo

| Parte | O que é testado |
|---|---|
| **Back-end** (`server/`) | Modelos de domínio (`Venda`, `FormaDePagamento`, `FechamentoDoCaixa`...), regras de negócio nos *services* e rotas da API |
| **Front-end** (`client/`) | Telas de lançamento, vendas do dia, fechamento e relatórios; validações de formulário e mensagens de erro |
| **Integração** | Front + API + MySQL funcionando juntos nos fluxos completos |

**Fora do escopo por enquanto:** testes de carga/desempenho e testes de segurança aprofundados.

---

## 3. Estratégia de testes

```
        ▲   Testes manuais de ponta a ponta (navegador)    ← poucos, cobrem o fluxo inteiro
       ▲▲▲  Testes da API (requisições HTTP)               ← regras de negócio
     ▲▲▲▲▲▲ Testes unitários dos modelos (node:test)       ← muitos, rápidos, sem banco
```

1. **Testes unitários:** `node:test` + `tsx`, na pasta `server/tests` (ver `server/tests/README.md`). Rodam com `npm test`.
2. **Testes da API:** chamar as rotas diretamente (navegador, Postman/Insomnia ou `curl`) e conferir respostas e códigos HTTP.
3. **Testes manuais de ponta a ponta:** executar os fluxos reais no navegador, como um vendedor faria.
4. **Integração contínua:** o workflow `ci-server.yml` roda `npm test` em todo Pull Request.

---

## 4. Ambiente de teste

| Item | Configuração |
|---|---|
| Sistema operacional | Windows 11 |
| Banco de dados | MySQL Server local, banco `gestaofinanceiro` |
| Back-end | Node + TypeScript + Express — `cd server && npm run dev` → http://localhost:3000 |
| Front-end | React + Vite — `cd client && npm run dev` → http://localhost:5173 |
| Navegador | Google Chrome |
| Verificação rápida | http://localhost:3000/health/db deve responder `{"status":"ok","database":"conectado"}` |

---

## 5. Casos de teste

### Back-end

| ID | Caso | Resultado esperado | Situação |
|---|---|---|---|
| BE-01 | Cada tipo de erro carrega o seu status HTTP | Validação 400, não encontrado 404, conflito 409 | Automatizado (`Erros.test.ts`) |
| BE-02 | `GET /health/db` com o MySQL ligado | `{"status":"ok","database":"conectado"}` | Manual |

### Front-end

| ID | Caso | Resultado esperado | Situação |
|---|---|---|---|
| FE-01 | Abrir a página inicial com server e banco ligados | Mostra "Servidor e banco de dados conectados." | Manual |
| FE-02 | Abrir a página inicial com o server desligado | Mostra "Não foi possível falar com o servidor." | Manual |

Novos casos são adicionados à medida que as funcionalidades forem implementadas.

---

## 6. Defeitos encontrados

| ID | Descrição | Gravidade | Situação |
|---|---|---|---|
| — | Nenhum até o momento | — | — |
