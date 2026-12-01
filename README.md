# EstoqueFácil

Sistema simples de controle de estoque e vendas para pequenos comércios.
Requisitos completos em [PRD.md](./PRD.md).

## Pré-requisitos
- Node.js 20+
- Docker (para o PostgreSQL local)

## Como rodar o backend

```bash
# 1. banco de dados (na raiz do projeto)
cp .env.example .env        # Windows (cmd): copy .env.example .env
# edite o .env e defina POSTGRES_PASSWORD
docker compose up -d

# 2. dependências e variáveis de ambiente
cd backend
cp .env.example .env        # Windows (cmd): copy .env.example .env
# edite o backend/.env: mesma senha do banco no DATABASE_URL,
# JWT_SECRET e as senhas do seed
npm install

# 3. tabelas e dados iniciais
npx prisma migrate dev
npm run seed

# 4. servidor (http://localhost:3000)
npm run dev
```

Teste rápido: `curl http://localhost:3000/api/saude` deve responder `{"status":"ok"}`.

O seed cria os usuários `dono@estoquefacil.com` e `atendente@estoquefacil.com`
(senhas definidas no `.env`) e três categorias.

## Testes
Com o banco no ar, migrações aplicadas e seed executado:

```bash
cd backend
npm test
```

## Padrões
Conventional Commits; branches `feature/*` com PR para `develop` (PRD, seção 10).
