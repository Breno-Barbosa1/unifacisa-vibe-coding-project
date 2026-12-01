# EstoqueFácil

Sistema simples de controle de estoque e vendas para pequenos comércios.
Requisitos completos em [PRD.md](./PRD.md).

## Pré-requisitos
- Node.js 20+
- Docker (para o PostgreSQL local)

## Como rodar o backend

```bash
# banco de dados
docker compose up -d

# dependências e variáveis de ambiente
cd backend
cp .env.example .env
npm install

# servidor (http://localhost:3000)
npm run dev
```

Teste rápido: `curl http://localhost:3000/api/saude` deve responder `{"status":"ok"}`.

## Testes
```bash
cd backend
npm test
```

## Padrões
Conventional Commits; branches `feature/*` com PR para `develop` (PRD, seção 10).
