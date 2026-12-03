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

### Back-end — testes automatizados (`npm test`, 52 casos)

| ID | Caso | Resultado esperado | Arquivo |
|---|---|---|---|
| BE-01 | Cada tipo de erro carrega o seu status HTTP | 400, 404, 409 | `Erros.test.ts` |
| BE-02 | Venda com valor zero, negativo, vazio, texto ou acima do máximo | Recusada (400) | `Venda.test.ts` |
| BE-03 | Venda com forma de pagamento desconhecida | Recusada (400) | `Venda.test.ts` |
| BE-04 | Valor "49,90" (com vírgula) e arredondamento para centavos | 49,90 / 1001 centavos | `Venda.test.ts` |
| BE-05 | Corrigir venda com dado inválido | Nada muda (não fica pela metade) | `Venda.test.ts` |
| BE-06 | Data inexistente (31/02) ou fora do formato | Recusada (400) | `DatasEMeses.test.ts` |
| BE-07 | "Hoje" às 23h em Brasília com o servidor em UTC | Continua sendo o mesmo dia | `DatasEMeses.test.ts` |
| BE-08 | Soma 0,10 + 0,20 | 0,30 exato | `Relatorios.test.ts` |
| BE-09 | Resumo por forma de pagamento, ticket médio e percentual | Valores corretos; vazio não divide por zero | `Relatorios.test.ts` |
| BE-10 | Relatório mensal: todos os dias, melhor dia, dias futuros, variação | Valores corretos | `Relatorios.test.ts` |
| BE-11 | Senha guardada só como hash; login confere senha certa e recusa errada | OK | `Usuario.test.ts` |
| BE-12 | Conta com nome, e-mail, senha curta ou perfil inválidos | Recusada (400) | `Usuario.test.ts` |
| BE-13 | Personalização padrão; cor em formato inválido; contraste WCAG | Branco/preto/laranja; recusada (400); 21 para preto e branco | `Personalizacao.test.ts` |
| BE-15 | Venda de R$ 49,90 com troco de R$ 50,10 (dinheiro ou Pix) / valor certinho | Recebido R$ 100,00 / sem troco, recebido = venda | `Troco.test.ts` |
| BE-16 | Troco em venda que não é dinheiro, troco em cartão, zero ou texto | Recusado (400) | `Troco.test.ts` |
| BE-17 | Corrigir venda tirando o troco ou trocando para cartão com troco | Tira o troco / recusa sem mudar nada | `Troco.test.ts` |
| BE-18 | Resumo com trocos em dinheiro e Pix | Total vendido = soma das vendas = total recebido − trocos | `Troco.test.ts` |
| BE-19 | Histórico de vendas | 30 dias contando hoje (1/12 → desde 2/11), mais recentes primeiro; `somarDias` atravessa mês e ano | `Historico.test.ts` |
| BE-20 | `TOKEN_SEGREDO` ausente, de exemplo ou curto | Sem: gera um aleatório e avisa; fraco em produção: o servidor não sobe | `Segredo.test.ts` |
| BE-21 | Nome e limpeza dos backups | Nome com dia/hora da loja; mantém só os N mais recentes e nunca apaga outros arquivos | `Backup.test.ts` |
| BE-22 | Desfazer venda pelo balcão | Só com o código certo, dentro de 2 min e uma vez; depois que o master mexe, não desfaz | `Desfazer.test.ts` |
| BE-23 | Meta do mês | Percentual, quanto falta e quanto por dia (contando hoje); meta batida; recusa zero/negativa/texto | `Meta.test.ts` |
| BE-14 | Texto ilegível sobre o fundo, destaque igual ao fundo, logo que não é imagem ou grande demais | Recusada (400) | `Personalizacao.test.ts` |

### Back-end — testes da API (manuais, com `curl`)

| ID | Caso | Resultado esperado | Situação |
|---|---|---|---|
| API-01 | `POST /vendas` sem login | 201, venda no dia de hoje | Passou |
| API-02 | Relatórios sem login | 401 | Passou |
| API-03 | Criar master no primeiro acesso / tentar criar um segundo | 201 / 409 | Passou |
| API-04 | Login com senha errada | 401 "E-mail ou senha inválidos." | Passou |
| API-05 | Gerente vê o dashboard | 200 | Passou |
| API-06 | Gerente tenta apagar venda ou listar usuários | 403 | Passou |
| API-07 | Master corrige e apaga venda | 200 / 204 | Passou |
| API-08 | Master tenta excluir a própria conta | 409 | Passou |
| API-09 | Relatório diário com data 2026-02-30 | 400 | Passou |
| API-10 | `GET /personalizacao` sem login | 200, padrão branco/preto/laranja | Passou |
| API-12 | Banco antigo, sem as colunas do troco | Colunas `troco_valor`/`troco_forma` criadas sozinhas no primeiro uso | Passou |
| API-13 | `GET /vendas/historico` sem login | 401 | Passou |
| API-14 | `POST /vendas/:id/desfazer` com código falso / certo / de novo | 409 / 204 / 409; a venda some do banco | Passou (servidor real) |
| API-15 | `GET /backup` e `PUT /metas/:mes` sem login | 401 | Passou |
| API-16 | Backup gerado restaurado num banco separado | As 3 tabelas iguais às originais (linha a linha) | Passou |
| API-11 | `PUT /personalizacao` sem login (mesmo com logo de 600 KB no corpo) | 401 (e não 413) | Passou |

### Front-end (manuais, no navegador)

| ID | Caso | Resultado esperado | Situação |
|---|---|---|---|
| FE-01 | Digitar 4990 no valor | Mostra R$ 49,90 | A testar |
| FE-02 | Registrar sem escolher a forma de pagamento | Botão desabilitado | A testar |
| FE-03 | Registrar venda | Tela "Venda registrada" com o resumo; venda na lista "Registradas agora" | A testar |
| FE-17 | Tocar em "Registrar outra venda" | Volta ao formulário com valor, forma, troco e observação em branco, cursor no valor | A testar |
| FE-04 | Primeiro acesso → criar conta master | Entra direto no dashboard | A testar |
| FE-05 | Dashboard e relatórios com vendas | Totais batem com as vendas lançadas | A testar |
| FE-06 | Clicar num dia do gráfico / da tabela mensal | Abre o relatório diário daquele dia | A testar |
| FE-07 | Gerente logado | Não vê o menu Usuários nem os botões Corrigir/Apagar | A testar |
| FE-08 | Todas as telas no celular (360 e 390 px) e no computador (1280 px) | Sem rolagem horizontal; vendas em cartões sem sobreposição | Conferido por captura de tela (navegador headless) |
| FE-22 | Digitar 4990 com o cursor no meio do campo de valor | Mostra R$ 49,90 (os números entram sempre no fim) | Passou (o defeito D-01 foi corrigido) |
| FE-23 | Painel no celular: tocar em ☰ | Menu lateral desliza da esquerda; fecha ao escolher opção, tocar fora, no × ou Esc | Conferido por captura de tela (abrir) |
| FE-24 | Painel no computador (1280 px) | Menu lateral fixo à esquerda, item atual destacado | Conferido por captura de tela |
| FE-25 | Gerente no menu lateral | Não aparece o grupo Administração | A testar |
| FE-12 | Balcão: venda de R$ 49,90, escolher Dinheiro, recebido R$ 100,00 | Mostra "Troco a devolver: R$ 50,10" e a escolha Dinheiro / Pix | A testar |
| FE-13 | Dinheiro sem informar o recebido nem tocar em "Valor certinho" | Botão Registrar desabilitado | A testar |
| FE-14 | Registrar com troco em Pix | Relatório: total vendido R$ 49,90; recebido R$ 100,00 − troco em Pix R$ 50,10 | A testar |
| FE-16 | Recebido menor que o valor da venda | Aviso "O valor recebido é menor que o valor da venda." e botão desabilitado | A testar |
| FE-18 | Tocar em "Valor certinho" | Recebido = valor da venda, "Sem troco", venda registrada sem troco | A testar |
| FE-15 | Trocar a forma de Dinheiro para Pix depois de marcar troco | O bloco do troco some e a venda vai sem troco | A testar |
| FE-19 | Histórico: corrigir o valor de uma venda | Histórico, dashboard e relatórios mostram o novo valor | A testar |
| FE-20 | Histórico: filtrar por Pix e buscar por observação | Só aparecem as vendas que batem; total filtrado | A testar |
| FE-26 | Dashboard | Só informações do mês atual (nada do dia) | Conferido por captura de tela |
| FE-27 | Histórico: dia com muitas vendas | A área do dia tem altura limite (380 px no celular, 420 px no computador) e rola por dentro | Conferido (medido no navegador headless) |
| FE-21 | Gerente no histórico | Vê as vendas, sem os botões Corrigir/Apagar | A testar |
| FE-28 | Balcão: registrar e tocar em Desfazer | Contagem regressiva; venda desfeita; valor, recebido e observação voltam ao formulário | Passou (navegador headless) |
| FE-29 | Dashboard: definir/alterar meta (master) | Barra, % e "vender R$ X por dia"; gerente não vê o botão | Passou (master) |
| FE-30 | Relatórios: exportar Excel e PDF | Arquivos baixados com tabelas, totais e cores do sistema | Passou (conferido o conteúdo) |
| FE-31 | Usuários: Baixar backup agora | Baixa `gestaofinanceiro-AAAA-MM-DD-HHMM.sql` | Passou |
| FE-09 | Personalização: trocar cor ou logo | Pré-visualiza na hora; sair sem salvar volta ao que estava | A testar |
| FE-10 | Personalização salva | Balcão, login e painel mostram a nova logo e as cores (em outro aparelho, ao recarregar) | A testar |
| FE-11 | Gerente logado | Não vê o menu Personalização | A testar |

---

## 6. Defeitos encontrados

| ID | Descrição | Gravidade | Situação |
|---|---|---|---|
| D-01 | No campo de valor, com o cursor fora do fim (ex: tocando no meio do campo no celular), os números entravam no lugar errado: 4990 virava R$ 49.900,00 | Alta | Corrigido: `ValorDigitado.aposEdicao` põe os números sempre no fim |
