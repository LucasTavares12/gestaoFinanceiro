# Sistema de Gestão Financeira para Loja de Roupas

Sistema web para registrar as vendas do dia de uma loja de roupas e fechar o caixa no fim do expediente, substituindo o caderno de anotações.

> **Situação atual:** estrutura do projeto pronta (client, server, banco, Docker e CI). As funcionalidades descritas abaixo são o escopo planejado e serão implementadas nas próximas etapas.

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

1. Ao abrir o sistema, aparece o **dia de hoje** (a "página do caderno").
2. A cada venda, o vendedor informa o **valor** e a **forma de pagamento** (dinheiro, Pix, cartão de débito ou cartão de crédito) e, se quiser, uma observação.
3. A lista de vendas do dia e o **total** vão sendo atualizados na hora.
4. No fim do expediente, o **fechamento do caixa** mostra o total do dia e quanto entrou em cada forma de pagamento.
5. Dias anteriores podem ser consultados a qualquer momento, e os relatórios mostram o desempenho do mês.

---

## 2. Funcionalidades

| Funcionalidade | Como funciona | Situação |
|---|---|---|
| **Lançar venda** | Informa valor e forma de pagamento (e uma observação opcional). A venda entra no dia de hoje. | Planejado |
| **Vendas do dia** | Lista as vendas do dia em ordem de horário, com o total sempre atualizado. Dá para corrigir ou apagar uma venda lançada errada. | Planejado |
| **Fechamento do caixa** | Total do dia, quantidade de vendas, ticket médio e o valor por forma de pagamento (útil para conferir a gaveta de dinheiro e o extrato da maquininha). | Planejado |
| **Consultar outro dia** | Escolhe uma data e vê a "página" daquele dia, como folhear o caderno. | Planejado |
| **Relatórios** | Faturamento do mês, comparação com o mês anterior, melhor dia, gráfico por dia e faturamento por forma de pagamento. | Planejado |
| **Acesso com login** | Só quem tem conta acessa o sistema. | Planejado |

### Visual

- Telas **responsivas**: pensadas para uso no celular, no balcão, e também no computador.
- Tema claro e escuro conforme o sistema do aparelho.

---

## 3. Arquitetura

Sem entrar em detalhes técnicos, o sistema pode ser entendido como um conjunto de três partes que trabalham juntas:

| Parte | Função |
|---|---|
| Telas da loja | Onde o vendedor lança as vendas, vê o dia, fecha o caixa e consulta os relatórios. |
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
| `server/src/module` | **Entidades e regras do domínio** (ex: `Venda`, `FormaDePagamento`, `FechamentoDoCaixa`). Cada entidade valida os próprios dados. |
| `server/src/services` | **Serviços**: casos de uso que combinam entidades e repositórios (ex: lançar venda, fechar o caixa do dia). |
| `server/src/repositories` | **Repositórios**: leitura e gravação no MySQL. Todos herdam da classe abstrata `Repositorio`. |
| `server/src/controllers` | **Controllers**: recebem as requisições HTTP e chamam os serviços. Todos herdam da classe base `Controlador`. |
| `server/src/erros` | **Hierarquia de erros** (`ErroDaAplicacao` → validação, não encontrado, conflito), cada um com o seu status HTTP. |
| `server/src/middlewares` | Tratamento de erros inesperados (e, futuramente, autenticação). |

Pilares da orientação a objetos aplicados:

- **Encapsulamento:** atributos privados com métodos que aplicam as regras (ex: uma `Venda` não aceita valor zero ou negativo).
- **Herança:** `Repositorio` → repositórios; `Controlador` → controllers; `ErroDaAplicacao` → tipos de erro; `ApiClient` → serviços do frontend.
- **Polimorfismo:** cada tipo de erro define o seu `status` HTTP.
- **Abstração:** classes abstratas (`Repositorio`, `Controlador`, `ErroDaAplicacao`, `ApiClient`) e objetos de valor (ex: `Dinheiro`).

O frontend segue a mesma ideia: as regras de exibição ficam em classes de modelo (`client/src/models`) e o acesso à API em classes de serviço (`client/src/services`), que herdam de `ApiClient`.

---

## 4. Entidades

> Entidades são os principais elementos que fazem parte do funcionamento do sistema.

| Entidade | Papel no sistema |
|---|---|
| **Venda** | Cada linha do antigo caderno: data, valor, forma de pagamento e observação. |
| **Forma de pagamento** | Como o cliente pagou: dinheiro, Pix, cartão de débito ou cartão de crédito. |
| **Dia de vendas** | A "página do caderno": reúne as vendas de uma data e calcula o total. |
| **Fechamento do caixa** | Resumo do fim do expediente: total, quantidade de vendas, ticket médio e total por forma de pagamento. |
| **Relatório mensal** | Calcula o faturamento e os indicadores do mês. |
| **Usuário** | Conta de acesso ao sistema (planejado). |

---

## 5. Relações

| Elementos | Como se relacionam | Explicação |
|---|---|---|
| Dia de vendas e Venda | Um dia tem várias vendas | Igual a uma página do caderno com várias linhas. |
| Venda e Forma de pagamento | Cada venda tem uma forma de pagamento | Permite separar quanto entrou em dinheiro, Pix e cartão. |
| Fechamento do caixa e Dia de vendas | Cada dia tem um fechamento | O fechamento soma as vendas do dia. |
| Relatório mensal e Dia de vendas | Um mês reúne vários dias | Permite comparar dias e meses. |

---

## 6. Dados

| Tipo de informação | Por que é importante |
|---|---|
| **Vendas** (data, valor, forma de pagamento, observação) | São o coração do sistema: substituem as linhas do caderno. |
| **Data de cada venda** | Separa as vendas por dia, como as páginas do caderno. |
| **Forma de pagamento** | Permite conferir o dinheiro da gaveta e os valores da maquininha e do Pix. |
| **Contas de acesso** | Controlam quem pode lançar e consultar as vendas (planejado). |

### Tabelas do banco

| Tabela | Conteúdo |
|---|---|
| `vendas` | `id`, `data_venda`, `valor` (decimal, em reais), `forma_pagamento` (`DINHEIRO`, `PIX`, `CARTAO_DEBITO`, `CARTAO_CREDITO`), `observacao`, `criado_em` |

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

2. **Server:** copie `server/.env.example` para `server/.env` e preencha os dados do MySQL. Depois:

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

   O site abre no endereço mostrado no terminal (normalmente `http://localhost:5173`).

### Comandos disponíveis

| Pasta | Comando | O que faz |
|---|---|---|
| `server` | `npm run dev` | Sobe a API e reinicia sozinha a cada alteração |
| `server` | `npm run build` | Compila o TypeScript para `dist/` |
| `server` | `npm start` | Roda a versão compilada |
| `server` | `npm test` | Roda os testes automatizados |
| `client` | `npm run dev` | Sobe o site em modo de desenvolvimento |
| `client` | `npm run build` | Gera a versão final do site em `dist/` |
| `client` | `npm run lint` | Confere o padrão do código (ESLint) |

### Como rodar o projeto completo com Docker Compose

O `docker-compose.yml` sobe o banco de dados (MySQL), o server e o client com um único comando, já ligados entre si.

Pré-requisito: ter o Docker Desktop instalado e aberto. Na raiz do projeto:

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

O endereço da API (`VITE_API_URL`) é passado no momento do build do client, porque o Vite o incorpora ao site compilado.

### Integração Contínua (CI)

O projeto usa GitHub Actions. A cada Pull Request (e a cada push na `main`), os workflows da pasta `.github/workflows` rodam sozinhos:

- `ci-server.yml`: instala, compila e roda os testes do server.
- `ci-client.yml`: instala, roda o lint e compila o client.

Se algum passo falhar, o Pull Request aparece como reprovado e o motivo pode ser consultado na aba **Actions** do GitHub.

---

## 9. Conclusão

O projeto busca acabar com o caderno de vendas da loja. Cada venda passa a ser lançada no sistema na hora em que acontece, o total do dia é calculado automaticamente e o fechamento do caixa mostra quanto entrou em cada forma de pagamento, sem contas na calculadora.

Com o histórico guardado no banco de dados, a loja ganha segurança (nada se perde com uma página rasgada) e uma visão clara do próprio faturamento: o dono passa a comparar dias e meses e a tomar decisões com base em números, e não em memória.
