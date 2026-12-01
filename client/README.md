# Client — Gestão Financeira

Frontend do sistema, feito com **React + TypeScript + Vite**.

## Como rodar

```bash
cp .env.example .env   # VITE_API_URL aponta para a API (padrão: http://localhost:3000)
npm install
npm run dev
```

O site abre em `http://localhost:5173`.

## Organização

| Rota | Página |
|---|---|
| `/` | Balcão: registrar venda (sem login) |
| `/entrar` | Login e primeiro acesso (criação da conta master) |
| `/painel` | Dashboard |
| `/painel/diario?data=AAAA-MM-DD` | Relatório diário |
| `/painel/mensal?mes=AAAA-MM` | Relatório mensal |
| `/painel/usuarios` | Usuários (só master) |

| Pasta | O que contém |
|---|---|
| `src/pages` | Páginas, uma por rota (registradas em `App.tsx`). As do painel ficam em `pages/painel`. |
| `src/components` | Componentes reutilizáveis das telas. |
| `src/hooks` | Hooks do React. |
| `src/models` | Classes com regras de exibição (ex: `Dinheiro` formata valores em reais). |
| `src/services` | Acesso à API. Cada serviço herda de `ApiClient`, que já traz `get`, `post`, `put`, `patch` e `excluir`. |

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Modo de desenvolvimento |
| `npm run build` | Gera a versão final em `dist/` |
| `npm run lint` | Confere o padrão do código (ESLint) |
| `npm run preview` | Abre localmente a versão gerada pelo build |
