# Sistema de Gestão Financeira para Loja de Roupas

Sistema web para registrar as vendas do dia de uma loja de roupas e fechar o caixa no fim do expediente, substituindo o caderno de anotações.

> **Situação atual:** primeira versão funcionando: lançamento de vendas no balcão, login com níveis de acesso, dashboard e relatórios diário e mensal. O sistema vai sendo melhorado ao longo do desenvolvimento.

---

## 1. Projeto

### O que é o sistema

O Sistema de Gestão Financeira é uma plataforma onde a loja lança cada venda no momento em que ela acontece (valor e forma de pagamento) e, ao final do dia, vê o total vendido já somado e separado por forma de pagamento.

### Para quem foi criado

O sistema foi pensado para **lojas de roupas** (e pequenos comércios em geral) que ainda controlam as vendas em **caderno**: uma página por dia, com a data no topo e uma linha para cada venda.

### Qual problema procura resolver

Hoje, cada venda é anotada à mão e, no fim do expediente, alguém soma tudo na calculadora. Isso aumenta as chances de:

- erros de soma no fechamento do caixa;
- vendas esquecidas ou anotadas com o valor errado;
- letra ilegível e páginas perdidas ou rasgadas;
- dificuldade para saber quanto entrou em dinheiro, Pix ou cartão;
- nenhuma visão do mês: comparar dias e meses exige folhear o caderno inteiro.

### Objetivo principal

Automatizar o caderno de vendas: lançar cada venda em poucos toques, ter o total do dia sempre atualizado e guardar o histórico de forma segura, permitindo consultar qualquer dia ou mês sem fazer contas.

### Como funciona de maneira geral

**No balcão (funcionários, sem login):**

1. A tela inicial já abre pronta para lançar: mostra o **dia de hoje** (a "página do caderno").
2. A cada venda, o funcionário digita o **valor**, toca na **forma de pagamento** (dinheiro, Pix, cartão de débito ou cartão de crédito) e, se quiser, escreve uma observação.
3. A venda é gravada no sistema e já entra nas somas do dia e do mês.

**No painel (com e-mail e senha):**

- O botão **Entrar** da tela inicial leva ao login.
- O **dashboard** mostra o vendido hoje, o vendido no mês (comparado com o mês anterior), o número de vendas, o ticket médio, o melhor dia, um gráfico com o total de cada dia do mês e quanto entrou em cada forma de pagamento.
- O **relatório diário** mostra todas as vendas de um dia, o total e o fechamento por forma de pagamento.
- O **relatório mensal** mostra a soma de cada dia e a soma do mês.

---

## 2. Funcionalidades

### Tela do balcão (pública)

| Funcionalidade | Como funciona |
|---|---|
| **Registrar venda** | Campo de valor "estilo maquininha" (os números entram como centavos: digitar 4990 vira R$ 49,90), quatro botões grandes para a forma de pagamento e observação opcional. A venda entra sempre no dia de hoje (horário de Brasília). |
| **Pagamento em dinheiro e troco** | O valor digitado é sempre o **valor da venda** (a soma dos produtos). Escolhendo **dinheiro**, aparece o campo **Valor recebido** (o que o cliente entregou): o sistema calcula o **troco a devolver** (recebido − venda) e pergunta se ele foi devolvido em **dinheiro** ou em **Pix**. Se o cliente entregou o valor exato, basta tocar em **Valor certinho**. O troco fica registrado como saída. |
| **Cartão de crédito (simulação)** | Só quando o master liga **Simular parcelas no balcão** (em Taxas do cartão; vem desligada). Desligada, a venda no crédito é registrada só com o valor e a forma, sem simular. Ligada: escolhendo **crédito**, o balcão faz na hora a simulação que antes era feita no aplicativo da maquininha: escolhe a **bandeira** (Visa, Mastercard, Elo, Hipercard, American Express) e aparecem as parcelas de **à vista até 10x**, cada uma com o valor da parcela e o total já com a taxa repassada ao cliente (valor cobrado = valor da venda ÷ (1 − taxa)). O cliente escolhe a parcela e o sistema mostra quanto passar na maquininha. A venda é registrada com o **valor da venda**; a bandeira, as parcelas e o valor cobrado ficam guardados e aparecem no painel. |
| **Confirmação** | Depois de registrar, o formulário dá lugar a um resumo da venda (valor, forma, hora e, se houver, recebido e troco) e ao botão **Registrar outra venda**, que volta ao formulário com todos os campos em branco. |
| **Desfazer** | Lançou errado? Durante **2 minutos** depois de registrar aparece **Desfazer** (com contagem regressiva), na confirmação e em cada venda de "Registradas agora". Ao desfazer, a venda sai do sistema e os dados voltam para o formulário, para corrigir e registrar de novo. Só o aparelho que lançou consegue desfazer (o servidor entrega um código de uso único só para ele); depois do prazo, a correção é feita pelo master no painel. |
| **Registradas agora** | Lista das últimas vendas lançadas naquele aparelho, para o funcionário conferir (e desfazer, dentro do prazo). |

### Painel (com login)

| Funcionalidade | Como funciona |
|---|---|
| **Dashboard** | Só o **mês atual** (o dia a dia fica no relatório diário): vendido no mês com a variação sobre o mês anterior, número de vendas, ticket médio, melhor dia, gráfico de vendas por dia (passando o mouse mostra o total e a quantidade; clicando, abre o relatório do dia), totais por forma de pagamento e recebido menos troco. **Meta do mês:** o master define quanto a loja quer vender; o cartão mostra a barra de progresso, o percentual, quanto falta e quanto vender por dia nos dias que restam (contando hoje) para bater a meta. O gerente vê a meta, mas não altera. |
| **Relatório diário** | Escolhe o dia (setas, calendário ou botão "Hoje"). Mostra total, quantidade, ticket médio, o fechamento por forma de pagamento e a lista de vendas com hora, forma, observação e valor. Ao lado, a conta **recebido menos troco**: total recebido − troco em dinheiro (saiu da gaveta) − troco em Pix (saiu da conta) = total vendido. Em cada venda com troco aparecem o valor recebido e o troco. O master pode **corrigir** (inclusive o troco) ou **apagar** uma venda lançada errada. **Exportar** em **Excel** (.xlsx, com os valores como números para somar no Excel) ou **PDF** (com a logo e as cores do sistema). No computador, botão **Imprimir**. |
| **Relatório mensal** | Escolhe o mês. Mostra total do mês, variação sobre o mês anterior, quantidade, ticket médio, melhor dia, gráfico por dia, totais por forma de pagamento e uma tabela com a soma de cada dia (por forma e total), com a linha de total do mês. Clicar num dia abre o relatório diário. **Exportar** em **Excel** ou **PDF** (bom para enviar ao contador). No computador, botão **Imprimir**. |
| **Histórico** | Todas as vendas dos **últimos 30 dias**, da mais nova para a mais antiga, agrupadas por dia (com o total de cada dia). Cada dia tem **altura limite e rola por dentro**, então um dia com muitas vendas não estica a página. Filtra por forma de pagamento e busca por observação ou valor. O master **corrige** ou **apaga** a venda ali mesmo, e o dashboard e os relatórios já mostram o valor corrigido. Vendas com mais de 30 dias saem do histórico, mas **continuam guardadas** e aparecem nos relatórios mensais. |
| **Usuários** (só master) | Cria contas (nome, e-mail, senha e nível), redefine senhas e exclui contas. Também tem o botão **Baixar backup agora** (cópia completa do banco, para guardar fora do servidor). |
| **Personalização** (só master) | Troca a **logo** (aparece no topo do painel, na tela do balcão e no login) e as **três cores principais**: fundo, textos/barra do topo e destaque. As mudanças aparecem na hora como pré-visualização e valem para todos depois de salvar. Não deixa salvar texto ilegível sobre o fundo. Botão para voltar ao padrão. |
| **Taxas do cartão** (só master) | Botão **Simular parcelas no balcão** (liga/desliga para todos os aparelhos) e a tabela com a taxa (em %) de cada bandeira, de à vista até 10x, como aparece na maquininha. Enquanto as taxas não são salvas, valem as de exemplo e o painel avisa. Botão para copiar as taxas de uma bandeira para todas. |
| **Primeiro acesso** | Enquanto não existe nenhuma conta, a tela de login pede os dados para criar a **conta master**. Depois disso, novas contas só são criadas pelo master. |

### Níveis de acesso

| Nível | Acesso |
|---|---|
| **Funcionário** (sem conta) | Só a tela do balcão: registra vendas. Não vê totais nem relatórios. |
| **Gerente** | Dashboard, relatórios diário e mensal e histórico (só para ver). Não corrige nem apaga vendas e não gerencia usuários. |
| **Master** | Acesso a tudo: dashboard, relatórios, corrigir e apagar vendas, gerenciar usuários e personalizar logo e cores. |

- Sempre existe pelo menos uma conta master, e ninguém exclui a própria conta.
- As permissões são conferidas no servidor, não só na tela.
- As senhas são guardadas apenas como hash (scrypt), nunca em texto.
- O login e o lançamento de vendas têm limite de tentativas por minuto, contra abuso.
- O `TOKEN_SEGREDO` (que assina os logins) é conferido ao subir: sem ele o servidor avisa; com valor de exemplo ou curto (menos de 32 caracteres), avisa e, em produção (`NODE_ENV=production`, como no Docker), **não sobe**. Gere um com `npm run gerar-segredo`.

### Backup dos dados

- **Automático:** com o servidor no ar, um backup completo do banco é salvo todo dia em `server/backups` (`gestaofinanceiro-AAAA-MM-DD-HHMM.sql`). Ele confere ao subir e de hora em hora; se o servidor ficou desligado, o backup sai assim que ele volta. Ficam só os **30 mais recentes**.
- **Manual:** `cd server && npm run backup` (ou `npm run backup:prod` na versão compilada).
- **Pelo painel:** Usuários → **Baixar backup agora**. Guarde essa cópia fora do servidor (pen drive, e-mail, nuvem): o backup automático fica no mesmo computador e não protege se ele quebrar.
- **Restaurar:** `mysql -u root -p gestaofinanceiro < server/backups/gestaofinanceiro-AAAA-MM-DD-HHMM.sql` (substitui as tabelas pelos dados do arquivo).
- Configuração no `.env`: `BACKUP_AUTOMATICO` (padrão `true`), `BACKUP_PASTA` (padrão `backups`) e `BACKUP_MANTER` (padrão `30`). A pasta de backups não vai para o Git.

### Visual

- **Identidade visual:** fonte Inter (embutida no sistema, funciona sem internet), cartões com cantos arredondados e sombras suaves, indicadores com ícones e o principal em degradê laranja.
  - **Balcão:** cabeçalho escuro com a data e quantas vendas o aparelho já registrou; o valor aparece num **visor** grande; formas de pagamento com ícone e selo de escolhido; observação recolhida em "+ Adicionar observação"; o botão mostra o valor ("Registrar R$ 49,90") e, no celular, fica preso embaixo da tela. A confirmação mostra o valor grande e um recibo (recebido, troco e observação).
  - **Login:** tela de apresentação com a marca (no computador, dividida em duas metades).
  - **Painel:** saudação ("Olá, Maria") com a data; no celular, botão flutuante **+** para registrar venda.
- **Feito primeiro para o celular**, que é onde o sistema é mais usado:
  - O painel tem um **menu lateral** com ícones (Dashboard; Relatórios: diário, mensal e histórico; Administração: usuários e personalização), o botão **Registrar venda** e, no rodapé, quem está logado e o botão de sair.
    - No computador (a partir de 900 px) o menu fica fixo à esquerda.
    - No celular e no tablet ele fica escondido e abre pelo botão ☰ do topo, deslizando da esquerda; fecha ao escolher uma opção, tocar fora, no × ou com Esc.
  - Listas de vendas viram cartões (hora e valor; forma; observação; botões Corrigir/Apagar grandes para o dedo). No relatório mensal, a tabela de cada dia mostra só dia, vendas e total.
  - No histórico, cada dia é recolhível (o mais recente já vem aberto) e os filtros deslizam para o lado.
  - Janelas (ex: corrigir venda) sobem de baixo; respeita o entalhe e a barra de gestos do iPhone; campos com letra de 16 px (o iPhone não dá zoom ao tocar).
  - Campo de valor "maquininha": os números entram sempre no fim, mesmo tocando no meio do campo.
  - Conferido em 360 px e 390 px de largura (sem rolagem para o lado) e no computador.
- Cores principais: **branco, preto e laranja** (fundo branco, textos e barra do topo pretos, botões e destaques laranja). O master pode trocar as três cores e a logo na aba Personalização; os outros tons (bordas, textos secundários, fundos suaves) são calculados a partir delas.
- Relatórios prontos para impressão.

---

## 3. Arquitetura

Sem entrar em detalhes técnicos, o sistema pode ser entendido como um conjunto de três partes que trabalham juntas:

| Parte | Função |
|---|---|
| Telas da loja | O balcão, onde o funcionário lança as vendas, e o painel, onde o master e o gerente acompanham o dashboard e os relatórios. |
| Regras das vendas | Parte responsável por validar e organizar as vendas: valor positivo, forma de pagamento válida, somas do dia e do mês. |
| Armazenamento das informações | Parte responsável por guardar todas as vendas com segurança. |

### Como as partes trabalham juntas

1. O vendedor lança a venda pela **tela da loja**.
2. As **regras das vendas** conferem os dados e calculam os totais.
3. A venda é guardada no **armazenamento**.
4. O fechamento e os relatórios leem essas mesmas informações, sempre atualizadas.

### Tecnologias utilizadas no desenvolvimento

| Parte do sistema | Tecnologia |
|---|---|
| Frontend (parte visual) | React com TypeScript (Vite) |
| Backend (regras e funcionamento interno) | Node.js com TypeScript (Express) |
| Base de dados | MySQL |

### Organização das pastas

```
gestaoFinanceiro/
├── client/                 Frontend (React + Vite)
│   └── src/
│       ├── components/     Componentes reutilizáveis das telas
│       ├── hooks/          Hooks do React
│       ├── models/         Classes com as regras de exibição (ex: Dinheiro)
│       ├── pages/          Páginas (uma por rota)
│       └── services/       Acesso à API (herdam de ApiClient)
├── server/                 Backend (Node + Express)
│   ├── database/           Script SQL de criação do banco
│   ├── src/
│   │   ├── controllers/    Recebem as requisições HTTP (herdam de Controlador)
│   │   ├── database/       Conexão com o MySQL (Database, singleton)
│   │   ├── erros/          Hierarquia de erros com status HTTP
│   │   ├── middlewares/    Tratamento de erros (e autenticação, no futuro)
│   │   ├── module/         Entidades e regras do domínio
│   │   ├── repositories/   Leitura e gravação no MySQL (herdam de Repositorio)
│   │   └── services/       Casos de uso
│   └── tests/              Testes automatizados (node:test)
├── docs/                   Documentação (diagrama de classes)
├── .github/workflows/      Integração contínua (GitHub Actions)
├── docker-compose.yml      Sobe banco, server e client juntos
└── QA.md                   Plano e casos de teste
```

### Organização do backend (orientação a objetos)

O backend é todo organizado em classes, separadas em camadas:

| Pasta | O que contém |
|---|---|
| `server/src/module` | **Entidades e regras do domínio** (`Venda`, `Troco`, `JanelaDeDesfazer`, `MetaDoMes`, `ArquivoDeBackup`, `FormaDePagamento`, `DataDaVenda`, `MesReferencia`, `ResumoDeVendas`, `ResumoDeTrocos`, `HistoricoDeVendas`, `RelatorioDiario`, `RelatorioMensal`, `PagamentoNoCredito`, `TabelaDeTaxas`, `ConfiguracaoDoCredito`, `BandeiraDoCartao`, `Usuario`, `PerfilDeAcesso`, `SenhaProtegida`, `RelogioDaLoja`, `Personalizacao`, `CorDoSistema`, `LogoDoSistema`). Cada entidade valida os próprios dados. |
| `server/src/services` | **Serviços**: casos de uso que combinam entidades e repositórios (`VendaService`, `RelatorioService`, `AutenticacaoService`, `UsuarioService`, `PersonalizacaoService`, `MetaService`, `BackupService`, `AgendadorDeBackup`). |
| `server/src/repositories` | **Repositórios**: leitura e gravação no MySQL (`VendaRepository`, `UsuarioRepository`, `PersonalizacaoRepository`, `MetaRepository`, `BackupRepository`). Todos herdam da classe abstrata `Repositorio`. |
| `server/src/controllers` | **Controllers**: recebem as requisições HTTP e chamam os serviços. Todos herdam da classe base `Controlador`. |
| `server/src/erros` | **Hierarquia de erros** (`ErroDaAplicacao` → validação 400, autenticação 401, acesso 403, não encontrado 404, conflito 409). |
| `server/src/middlewares` | Autenticação e nível de acesso, limite de requisições e tratamento de erros inesperados. |

Pilares da orientação a objetos aplicados:

- **Encapsulamento:** atributos privados com métodos que aplicam as regras (ex: uma `Venda` não aceita valor zero ou negativo, e só muda por `corrigir()`, que confere tudo antes de alterar; o `Usuario` nunca expõe o hash da senha).
- **Herança:** `Repositorio` → repositórios; `Controlador` → controllers; `ErroDaAplicacao` → tipos de erro; `ApiClient` → serviços do frontend.
- **Polimorfismo:** cada tipo de erro define o seu `status` HTTP; o `Controlador` responde qualquer um deles do mesmo jeito.
- **Abstração:** classes abstratas (`Repositorio`, `Controlador`, `ErroDaAplicacao`, `ApiClient`) e objetos de valor (`DataDaVenda`, `MesReferencia`, `FormaDePagamento`, `PerfilDeAcesso`).

### Rotas da API

| Método e rota | Quem usa | O que faz |
|---|---|---|
| `POST /vendas` | Público (balcão) | Registra uma venda no dia de hoje (devolve também o código para desfazer) |
| `POST /vendas/:id/desfazer` | Público, com o código da venda | Desfaz uma venda recém-lançada (até 2 minutos) |
| `GET /vendas?data=AAAA-MM-DD` | Master e gerente | Vendas de um dia |
| `GET /vendas/historico` | Master e gerente | Vendas dos últimos 30 dias, mais recentes primeiro |
| `PUT /vendas/:id` · `DELETE /vendas/:id` | Master | Corrige ou apaga uma venda |
| `GET /relatorios/dashboard` | Master e gerente | Mês atual |
| `GET /relatorios/diario?data=AAAA-MM-DD` | Master e gerente | Relatório de um dia |
| `GET /relatorios/mensal?mes=AAAA-MM` | Master e gerente | Relatório de um mês |
| `POST /login` · `GET /sessao` | Todos com conta | Entrar e conferir o login |
| `GET` · `POST /configuracao-inicial` | Primeiro acesso | Cria a conta master enquanto não há nenhuma conta |
| `GET` · `POST /usuarios` · `PUT /usuarios/:id/senha` · `DELETE /usuarios/:id` | Master | Gestão das contas |
| `GET /personalizacao` | Público (todas as telas) | Logo e cores do sistema |
| `PUT /personalizacao` | Master | Salva a logo e as cores |
| `PUT /metas/:mes` · `DELETE /metas/:mes` | Master | Define ou tira a meta de vendas do mês (AAAA-MM) |
| `GET /taxas-cartao` | Público (balcão) | Se a simulação no crédito está ligada e as taxas de cada bandeira |
| `PUT /taxas-cartao` | Master | Salva as taxas de cada bandeira (1x a 10x) |
| `PUT /taxas-cartao/simulacao` | Master | Liga ou desliga a simulação das parcelas no balcão (`{ ativa }`) |
| `GET /backup` | Master | Baixa uma cópia completa do banco em SQL |
| `GET /health` · `GET /health/db` | Verificação | API e banco no ar |

O frontend segue a mesma ideia: as regras de exibição ficam em classes de modelo (`client/src/models`) e o acesso à API em classes de serviço (`client/src/services`), que herdam de `ApiClient`.

---

## 4. Entidades

> Entidades são os principais elementos que fazem parte do funcionamento do sistema.

| Entidade | Papel no sistema |
|---|---|
| **Venda** | Cada linha do antigo caderno: data, valor da venda, forma de pagamento, observação e, se foi em dinheiro com troco, o troco. Valor recebido = venda + troco. |
| **Pagamento no crédito** | Bandeira, número de parcelas e valor cobrado na maquininha (venda + taxa repassada). Só em venda no cartão de crédito; não muda o valor da venda. |
| **Tabela de taxas** | Taxa do cartão por bandeira e número de parcelas (1x a 10x), usada para simular o parcelamento. |
| **Troco** | Saída de caixa numa venda em dinheiro: valor devolvido e se foi em dinheiro ou Pix. Opcional. |
| **Resumo de trocos** | A soma das saídas de troco de um dia ou mês, separada em dinheiro e Pix. |
| **Forma de pagamento** | Como o cliente pagou: dinheiro, Pix, cartão de débito ou cartão de crédito. |
| **Data da venda** | O dia da venda (a "página do caderno"), sempre uma data real do calendário. |
| **Resumo de vendas** | A soma do fim do expediente: total, quantidade, ticket médio e total por forma de pagamento. Soma em centavos para o total bater exatamente. |
| **Relatório diário** | As vendas de um dia e o resumo delas. |
| **Histórico de vendas** | As vendas dos últimos 30 dias (contando hoje), das mais novas para as mais antigas. |
| **Relatório mensal** | O resumo de cada dia do mês, o resumo do mês, o melhor dia e a comparação com o mês anterior. |
| **Usuário** | Conta que entra com e-mail e senha. |
| **Perfil de acesso** | O nível da conta: master ou gerente. |
| **Relógio da loja** | Diz que dia é hoje no fuso da loja (horário de Brasília). |
| **Personalização** | A identidade visual: logo e as três cores principais (fundo, textos e destaque). |
| **Cor do sistema** | Uma cor no formato #RRGGBB, que sabe calcular o contraste com outra (WCAG). |
| **Logo do sistema** | A imagem da logo (PNG, JPG, WEBP, GIF ou SVG, até 500 KB). |

---

## 5. Relações

| Elementos | Como se relacionam | Explicação |
|---|---|---|
| Data da venda e Venda | Um dia tem várias vendas | Igual a uma página do caderno com várias linhas. |
| Venda e Forma de pagamento | Cada venda tem uma forma de pagamento | Permite separar quanto entrou em dinheiro, Pix e cartão. |
| Relatório diário e Resumo de vendas | Cada dia tem um resumo | O resumo soma as vendas do dia (o fechamento do caixa). |
| Relatório mensal e Resumo de vendas | Um mês tem um resumo por dia e um do mês | Permite comparar dias e meses. |
| Usuário e Perfil de acesso | Cada conta tem um nível | Define o que a conta pode ver e alterar no painel. |

---

## 6. Dados

| Tipo de informação | Por que é importante |
|---|---|
| **Vendas** (data, valor, forma de pagamento, observação) | São o coração do sistema: substituem as linhas do caderno. |
| **Data de cada venda** | Separa as vendas por dia, como as páginas do caderno. |
| **Forma de pagamento** | Permite conferir o dinheiro da gaveta e os valores da maquininha e do Pix. |
| **Contas de acesso** | Controlam quem pode consultar os relatórios e alterar as vendas. |

### Tabelas do banco

| Tabela | Conteúdo |
|---|---|
| `vendas` | `id`, `data_venda`, `valor` (decimal, em reais), `forma_pagamento` (`DINHEIRO`, `PIX`, `CARTAO_DEBITO`, `CARTAO_CREDITO`), `observacao`, `troco_valor`, `troco_forma`, `cartao_bandeira`, `cartao_parcelas`, `cartao_valor_cobrado`, `criado_em` (hora do lançamento) |
| `usuarios` | `id`, `nome`, `email` (único), `senha_hash`, `perfil` (`MASTER`, `GERENTE`), `criado_em` |
| `metas` | `mes` (AAAA-MM), `valor` (meta de vendas do mês), `atualizado_em` |
| `simulacao_credito` | Se o balcão simula as parcelas no crédito (uma linha só; sem linha = desligada) |
| `taxas_cartao` | `bandeira`, `parcelas` (1 a 10), `taxa` (%), `atualizado_em` |
| `personalizacao` | Logo e as três cores do sistema (uma linha só) |

As tabelas também são criadas sozinhas na primeira vez que o sistema as usa.

---

## 7. Equipe

| Integrante | Função |
|---|---|
| _a definir_ | _a definir_ |

---

## 8. Infraestrutura e DevOps

### Como rodar localmente (sem Docker)

É preciso ter o **Node.js** (versão 24 ou mais nova) e o **MySQL** instalados.

1. **Banco de dados:** rode o script `server/database/gestaofinanceiro.sql` no MySQL. Ele cria o banco `gestaofinanceiro` e todas as tabelas, sem dados. Pode ser rodado de novo sem apagar nada.

   ```bash
   mysql -u root -p < server/database/gestaofinanceiro.sql
   ```

2. **Server:** copie `server/.env.example` para `server/.env` e preencha os dados do MySQL e o `TOKEN_SEGREDO` (um texto aleatório longo, usado para assinar os logins). Depois:

   ```bash
   cd server
   npm install
   npm run dev
   ```

   A API fica em `http://localhost:3000`. Para conferir: `http://localhost:3000/health/db` deve responder `{"status":"ok","database":"conectado"}`.

3. **Client:** copie `client/.env.example` para `client/.env` (o `VITE_API_URL` aponta para a API). Depois:

   ```bash
   cd client
   npm install
   npm run dev
   ```

   O site abre no endereço mostrado no terminal (normalmente `http://localhost:5173`). A tela inicial é a do balcão; o painel fica em `/painel`. No primeiro acesso, clique em **Entrar** e crie a conta master.

### Comandos disponíveis

| Pasta | Comando | O que faz |
|---|---|---|
| `server` | `npm run dev` | Sobe a API e reinicia sozinha a cada alteração |
| `server` | `npm run build` | Compila o TypeScript para `dist/` |
| `server` | `npm start` | Roda a versão compilada |
| `server` | `npm test` | Roda os testes automatizados |
| `server` | `npm run backup` | Faz um backup do banco agora, em `server/backups` |
| `server` | `npm run gerar-segredo` | Gera um `TOKEN_SEGREDO` forte para colocar no `.env` |
| `client` | `npm run dev` | Sobe o site em modo de desenvolvimento |
| `client` | `npm run build` | Gera a versão final do site em `dist/` |
| `client` | `npm run lint` | Confere o padrão do código (ESLint) |

### Como rodar o projeto completo com Docker Compose

O `docker-compose.yml` sobe o banco de dados (MySQL), o server e o client com um único comando, já ligados entre si.

Pré-requisito: ter o Docker Desktop instalado e aberto. Crie um arquivo `.env` na raiz do projeto com o `TOKEN_SEGREDO` (o Docker não sobe sem ele; gere com `cd server && npm run gerar-segredo`):

```bash
TOKEN_SEGREDO=cole-aqui-o-segredo-gerado
```

Depois, na raiz do projeto:

```bash
docker compose up --build
```

Quando terminar de subir, acesse o site em `http://localhost:8090`.

| Serviço | Função | Porta no computador |
|---|---|---|
| `db` | Banco de dados MySQL | não exposta |
| `server` | API (Node.js), usada pelo site | 3000 |
| `client` | Site (React + nginx) | 8090 |

- `docker compose ps`: confere se os três serviços estão ativos.
- `docker compose up -d`: roda em segundo plano.
- `docker compose down`: desliga tudo, mantendo os dados do banco.
- `docker compose down -v`: desliga **e apaga** os dados do banco.

O endereço da API (`VITE_API_URL`) é passado no momento do build do client, porque o Vite o incorpora ao site compilado. Os backups diários do server ficam em `server/backups`, fora do container.

### Integração Contínua (CI)

O projeto usa GitHub Actions. A cada Pull Request (e a cada push na `main`), os workflows da pasta `.github/workflows` rodam sozinhos:

- `ci-server.yml`: instala, compila e roda os testes do server.
- `ci-client.yml`: instala, roda o lint e compila o client.

Se algum passo falhar, o Pull Request aparece como reprovado e o motivo pode ser consultado na aba **Actions** do GitHub.

---

## 9. Conclusão

O projeto busca acabar com o caderno de vendas da loja. Cada venda passa a ser lançada pelo funcionário na hora em que acontece, o total do dia é calculado automaticamente e o fechamento do caixa mostra quanto entrou em cada forma de pagamento, sem contas na calculadora. O responsável pela loja entra com e-mail e senha e encontra tudo pronto: o dashboard, o relatório de cada dia e a soma do mês.

Com o histórico guardado no banco de dados, a loja ganha segurança (nada se perde com uma página rasgada) e uma visão clara do próprio faturamento: o dono passa a comparar dias e meses e a tomar decisões com base em números, e não em memória.
