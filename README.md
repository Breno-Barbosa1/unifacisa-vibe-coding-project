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

## API do MVP

Autenticação: header `Authorization: Bearer <token>` (obtido no login).

| Método | Rota | Perfil | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` | público | Login; devolve token JWT |
| GET | `/api/produtos` | dono, atendente | Lista e busca (`?busca=&page=&limit=`) |
| POST | `/api/produtos` | dono | Cadastra produto |
| PUT | `/api/produtos/:id` | dono | Edita produto |
| DELETE | `/api/produtos/:id` | dono | Desativa produto (exclusão lógica) |
| GET | `/api/categorias` | dono, atendente | Lista categorias |
| POST | `/api/estoque/entradas` | dono | Registra entrada de estoque |
| GET | `/api/estoque/alertas` | dono | Produtos com estoque baixo |
| GET | `/api/estoque/movimentacoes` | dono | Histórico (`?produtoId=`) |
| POST | `/api/vendas` | dono, atendente | Registra venda com baixa automática |

Erros seguem o formato `{ "erro": { "codigo", "mensagem" } }`
(400 validação, 401 não autenticado, 403 sem permissão, 404 não encontrado,
409 estoque insuficiente).

## Testes
Com o banco no ar, migrações aplicadas e seed executado:

```bash
cd backend
npm test
```

## Padrões
Conventional Commits; branches `feature/*` com PR para `develop` (PRD, seção 10).
