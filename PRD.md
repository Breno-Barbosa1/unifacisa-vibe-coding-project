# PRD - EstoqueFácil

> Documento de requisitos do produto, consolidado a partir dos artefatos das Fases 1 e 2.
> Serve como contexto principal para ferramentas de IA de código (Claude Code, Copilot etc.) na Fase 3.
> Equipe: Breno de Oliveira Barbosa | Base: documentos de 12 de novembro de 2026.

---

## 1. Visão geral

**EstoqueFácil** é um sistema simples de controle de estoque e vendas para pequenos comércios (mercadinhos, lojas de roupa, papelarias).

### Problema
Pequenos comércios controlam estoque em caderno, planilha ou de memória. Isso causa falta de produtos, perdas por validade e o dono não sabe quanto realmente lucra. As soluções de mercado são caras ou complexas demais para esse público.

### Objetivo geral
Desenvolver um sistema simples para controlar estoque e vendas de pequenos comércios.

### Objetivos específicos
- Registrar entradas e saídas de produtos.
- Alertar sobre estoque baixo.
- Registrar vendas e gerar relatórios simples.

### Usuários
| Perfil | Papel |
|---|---|
| **Dono** | Decide, consulta relatórios, cadastra produtos, registra entradas. Acesso total. |
| **Atendente/caixa** | Registra vendas e consulta produtos. |

### Escopo
| Entra | Não entra |
|---|---|
| Cadastro de produtos | Emissão de nota fiscal |
| Controle de estoque | Integração bancária / com maquininha |
| Registro de vendas | E-commerce / loja virtual |
| Relatórios básicos | Funcionamento offline |

### Riscos e restrições
- Prazo curto de desenvolvimento.
- Pouco conhecimento técnico do público-alvo.
- Dificuldade de obter dados reais de venda.
- Camadas gratuitas de hospedagem podem ter latência inicial e limites de uso.
- Sem internet o sistema não registra vendas.

---

## 2. Definição do MVP (foco da Fase 3)

**MVP:** login, cadastro de produtos, entrada de estoque, venda com baixa automática e alerta de estoque baixo.

### Product Backlog

Esforço: P (pequeno), M (médio), G (grande).

| ID | Item | Origem | Prioridade | Esforço | MVP |
|---|---|---|---|---|---|
| PB01 | Login com perfis dono e atendente | HU07 / RF08 | Alta | M | Sim |
| PB02 | Cadastro de produtos | HU01 / RF01 | Alta | M | Sim |
| PB03 | Registro de venda com baixa automática | HU02 / RF03 | Alta | G | Sim |
| PB04 | Entrada de estoque | HU04 / RF02 | Alta | M | Sim |
| PB05 | Alerta de estoque baixo | HU03 / RF04 | Alta | P | Sim |
| PB06 | Relatório de vendas por período | HU05 / RF06 | Média | M | Não |
| PB07 | Histórico de movimentações | RF05 | Média | P | Não |
| PB08 | Produtos mais vendidos e lucro estimado | HU06 / RF07 | Baixa | M | Não |
| PB09 | Cadastro de fornecedores | RF09 | Baixa | P | Não |
| PB10 | Exportar relatório em PDF | - | Baixa | M | Não |
| PB11 | Emissão de nota fiscal | - | **Não implementar** | - | Não |
| PB12 | Integração com maquininha | - | **Não implementar** | - | Não |
| PB13 | Loja virtual | - | **Não implementar** | - | Não |

### Ordem de implementação sugerida
1. Setup (monorepo, Docker Compose do PostgreSQL, Prisma, `.env.example`)
2. PB01 Login
3. PB02 Produtos
4. PB04 Entrada de estoque
5. PB03 Venda com baixa (transação)
6. PB05 Alerta de estoque baixo
7. Se sobrar tempo: PB07, PB06, PB08, PB09

---

## 3. Requisitos

### 3.1 Requisitos funcionais

| ID | Descrição | Prioridade |
|---|---|---|
| RF01 | Cadastrar, editar e excluir produtos (nome, categoria, preço de custo, preço de venda, quantidade, estoque mínimo). A exclusão é lógica. | Alta |
| RF02 | Registrar entrada de estoque (compra de fornecedor). | Alta |
| RF03 | Registrar venda com baixa automática no estoque. | Alta |
| RF04 | Exibir alerta de estoque baixo. | Alta |
| RF05 | Consultar histórico de movimentações. | Média |
| RF06 | Gerar relatório de vendas por período. | Média |
| RF07 | Exibir produtos mais vendidos e lucro estimado. | Baixa |
| RF08 | Autenticar usuário (login) com perfis dono e atendente. | Alta |
| RF09 | Cadastrar fornecedores (opcional). | Baixa |

### 3.2 Requisitos não funcionais

| ID | Descrição | Como é atendido |
|---|---|---|
| RNF01 | Interface simples, utilizável sem treinamento. | Poucas telas, fluxos curtos, linguagem do dia a dia. |
| RNF02 | Funcionar em celular e computador. | SPA responsiva (mobile first), instalável como PWA. |
| RNF03 | Tempo de resposta menor que 3 s nas operações comuns. | Índices no banco, paginação, consultas simples. |
| RNF04 | Senhas armazenadas com criptografia. | bcrypt; HTTPS; nunca senha em texto. |
| RNF05 | Backup periódico dos dados. | Backup diário do PostgreSQL (pg_dump agendado ou recurso do provedor). |

### 3.3 Regras de negócio

| ID | Descrição |
|---|---|
| RN01 | Não permitir venda com quantidade maior que o estoque disponível. |
| RN02 | O preço de venda não pode ser menor que zero. |
| RN03 | Somente o dono pode ver relatórios financeiros e excluir produtos. |
| RN04 | O alerta dispara quando a quantidade for menor ou igual ao estoque mínimo. |

---

## 4. Histórias de usuário

| ID | História | Critérios de aceitação |
|---|---|---|
| HU01 | Como dono, quero cadastrar produtos para ter meu estoque organizado. | Campos obrigatórios validados; produto aparece na lista após salvar. |
| HU02 | Como atendente, quero registrar uma venda para que o estoque seja atualizado sozinho. | Venda reduz a quantidade; bloqueia se faltar estoque. |
| HU03 | Como dono, quero receber alerta de estoque baixo para repor a tempo. | Alerta aparece quando a quantidade for menor ou igual ao mínimo. |
| HU04 | Como dono, quero registrar entradas de mercadoria para manter o estoque correto. | Quantidade soma ao estoque; fica no histórico. |
| HU05 | Como dono, quero ver o relatório de vendas por período para saber meu faturamento. | Filtro por data; mostra total vendido. |
| HU06 | Como dono, quero ver os produtos mais vendidos para decidir o que comprar. | Ranking dos 10 mais vendidos. |
| HU07 | Como usuário, quero fazer login para proteger os dados do comércio. | Acesso negado com senha errada. |

---

## 5. Casos de uso

| ID | Caso de uso | Ator | Descrição | Requisitos |
|---|---|---|---|---|
| UC01 | Fazer login | Dono, Atendente | Autentica o usuário e define seu perfil. | RF08, RNF04 |
| UC02 | Registrar venda | Dono, Atendente | Seleciona produtos e quantidades, finaliza a venda e baixa o estoque. | RF03, RN01 |
| UC03 | Consultar produtos | Dono, Atendente | Lista e busca produtos com quantidade e preço. | RF01 |
| UC04 | Cadastrar e editar produtos | Dono | Cria, altera e desativa produtos. | RF01, RN02, RN03 |
| UC05 | Registrar entrada de estoque | Dono | Soma quantidade ao estoque a partir de uma compra. | RF02 |
| UC06 | Visualizar alerta de estoque baixo | Dono | Lista produtos com quantidade menor ou igual ao mínimo. | RF04, RN04 |
| UC07 | Consultar histórico | Dono | Mostra entradas e saídas de cada produto. | RF05 |
| UC08 | Gerar relatório de vendas | Dono | Total vendido em um período. | RF06, RN03 |
| UC09 | Ver mais vendidos e lucro | Dono | Ranking de produtos e lucro estimado. | RF07 |
| UC10 | Cadastrar fornecedores | Dono | Mantém a lista de fornecedores. | RF09 |

### Fluxo crítico: registrar venda (UC02)
1. Atendente adiciona itens e quantidades na interface.
2. Interface envia `POST /api/vendas` com os itens.
3. API valida o token JWT e o perfil.
4. API consulta o estoque dos itens no banco.
5. **RN01:** o estoque é suficiente para todos os itens?
   - **Não:** responde `409 Conflict` com a mensagem do item afetado. **Nada é gravado.**
   - **Sim:** segue.
6. Em **uma única transação**, grava `Venda`, `ItemVenda`, baixa `Produto.quantidade` e cria `MovimentacaoEstoque` (tipo `SAIDA`).
7. API responde `201 Created` (incluindo alerta de estoque baixo, se aplicável).
8. Interface confirma a venda e mostra o alerta.

---

## 6. Arquitetura

### 6.1 Visão geral
Arquitetura cliente-servidor em camadas, com **monólito modular** no backend: uma única API REST organizada em módulos independentes. Frontend é uma SPA responsiva, instalável como PWA.

```
Usuário (dono ou atendente, navegador no celular ou computador)
        |
Frontend - React (SPA responsiva / PWA)
  Login | Produtos | Vendas | Estoque | Relatórios
        |  HTTPS / REST (JSON + token JWT)
Backend - API REST (Node.js + Express)
  Middlewares: autenticação JWT, perfil (RN03), validação (Zod), erros
  Módulos: Autenticação | Produtos | Estoque | Vendas | Relatórios | Fornecedores
        |  SQL via ORM (Prisma)
Banco de dados PostgreSQL  --->  Backup diário (pg_dump agendado)
```

### 6.2 Módulos

| Módulo | Responsabilidade | Atende |
|---|---|---|
| Frontend (React) | Telas, validação de formulários, navegação, consumo da API. | RNF01, RNF02 |
| Autenticação | Login, emissão e validação de JWT, perfis dono e atendente. | RF08, RN03, RNF04 |
| Produtos | CRUD de produtos e categorias, exclusão lógica. | RF01, RN02 |
| Estoque | Entradas, histórico de movimentações, alerta de estoque baixo. | RF02, RF04, RF05, RN04 |
| Vendas | Venda em transação, baixa automática, bloqueio por falta de estoque. | RF03, RN01 |
| Relatórios | Vendas por período, mais vendidos, lucro estimado. | RF06, RF07, RN03 |
| Fornecedores | Cadastro e consulta (opcional no MVP). | RF09 |
| PostgreSQL | Persistência relacional com integridade e transações. | RNF03, RNF05 |

### 6.3 Stack

| Camada | Tecnologia | Versão sugerida |
|---|---|---|
| Ambiente | Node.js LTS | 20 ou superior |
| Frontend | React, Vite, React Router, Tailwind CSS, Axios | React 18, Vite 5 |
| Backend | Express, Prisma, Zod, bcrypt, jsonwebtoken, helmet, cors, express-rate-limit, dotenv | Express 4, Prisma 5 |
| Banco | PostgreSQL | 15 ou superior |
| Testes | Jest + Supertest | - |
| Hospedagem | Vercel (front), Render (API), Neon ou Supabase (banco) | - |
| Local | Docker Compose | - |

### 6.4 Decisões técnicas

| Decisão | Alternativa descartada | Justificativa |
|---|---|---|
| Monólito modular | Microsserviços | Equipe pequena e prazo curto. |
| Banco relacional | NoSQL (MongoDB) | Dados fortemente relacionados e exigem transações. |
| Web responsiva (PWA) | App nativo | Um único código atende celular e computador. |
| Exclusão lógica (`ativo`) | Exclusão física | Preserva histórico de vendas e movimentações. |
| Quantidade gravada em `Produto` | Calcular a partir das movimentações | Consulta rápida (RNF03); movimentação continua como histórico auditável. |

### 6.5 Segurança
- Autorização por perfil no backend (RN03): somente o dono acessa relatórios e exclui produtos.
- Validação de todas as entradas com Zod; consultas parametrizadas via Prisma (contra injeção de SQL).
- Helmet, CORS restrito ao domínio do frontend, limite de tentativas de login.
- Senhas com bcrypt; JWT com expiração curta (JWT sem revogação imediata é limitação conhecida).
- Segredos em variáveis de ambiente, nunca no repositório.

---

## 7. Modelo de dados

### 7.1 Entidades e relacionamentos
- `Categoria` 1:N `Produto`
- `Usuario` 1:N `Venda`
- `Venda` 1:N `ItemVenda`
- `Produto` 1:N `ItemVenda`
- `Produto` 1:N `MovimentacaoEstoque`
- `Usuario` 1:N `MovimentacaoEstoque`
- `Fornecedor` 1:N `MovimentacaoEstoque` (opcional, nas entradas)
- `Venda` 1:N `MovimentacaoEstoque` (opcional, nas saídas)

### 7.2 Dicionário de dados

**Usuario**
| Campo | Tipo | Restrições |
|---|---|---|
| id | inteiro | PK, automático |
| nome | texto (100) | obrigatório |
| email | texto (150) | único, obrigatório |
| senha_hash | texto (255) | obrigatório, hash bcrypt |
| perfil | texto (10) | `DONO` ou `ATENDENTE` |
| ativo | booleano | padrão verdadeiro |

**Categoria**
| Campo | Tipo | Restrições |
|---|---|---|
| id | inteiro | PK, automático |
| nome | texto (80) | único, obrigatório |

**Produto**
| Campo | Tipo | Restrições |
|---|---|---|
| id | inteiro | PK, automático |
| nome | texto (120) | obrigatório |
| categoria_id | inteiro | FK Categoria |
| preco_custo | decimal (10,2) | >= 0 |
| preco_venda | decimal (10,2) | >= 0 (RN02) |
| quantidade | inteiro | >= 0 (RN01) |
| estoque_minimo | inteiro | padrão 0 (RN04) |
| ativo | booleano | padrão verdadeiro |

**Fornecedor**
| Campo | Tipo | Restrições |
|---|---|---|
| id | inteiro | PK, automático |
| nome | texto (120) | obrigatório |
| telefone | texto (20) | opcional |
| ativo | booleano | padrão verdadeiro |

**Venda**
| Campo | Tipo | Restrições |
|---|---|---|
| id | inteiro | PK, automático |
| usuario_id | inteiro | FK Usuario |
| data_hora | data e hora | padrão agora |
| total | decimal (10,2) | obrigatório, soma dos subtotais |

**ItemVenda**
| Campo | Tipo | Restrições |
|---|---|---|
| id | inteiro | PK, automático |
| venda_id | inteiro | FK Venda |
| produto_id | inteiro | FK Produto |
| quantidade | inteiro | > 0 |
| preco_unitario | decimal (10,2) | obrigatório, preço no momento da venda |
| subtotal | decimal (10,2) | quantidade x preço unitário |

**MovimentacaoEstoque**
| Campo | Tipo | Restrições |
|---|---|---|
| id | inteiro | PK, automático |
| produto_id | inteiro | FK Produto |
| tipo | texto (10) | `ENTRADA` ou `SAIDA` |
| quantidade | inteiro | > 0 |
| fornecedor_id | inteiro | FK opcional (entradas) |
| usuario_id | inteiro | FK Usuario |
| venda_id | inteiro | FK opcional (saídas por venda) |
| data_hora | data e hora | padrão agora |

### 7.3 Regras de integridade
- A venda é gravada em **uma transação**: `Venda`, `ItemVenda`, baixa em `Produto.quantidade` e `MovimentacaoEstoque` (SAIDA) são salvos juntos ou nenhum é.
- Alerta de estoque baixo (RN04) é uma consulta: produtos **ativos** com `quantidade <= estoque_minimo`.
- O preço de venda é copiado para `ItemVenda.preco_unitario`, assim mudanças de preço não alteram vendas antigas.
- Lucro estimado (RF07): soma de `(preco_unitario - preco_custo atual) x quantidade`. É estimativa, pois o custo pode ter mudado.
- Índices sugeridos: `Produto(nome)`, `Venda(data_hora)`, `ItemVenda(produto_id)`, `MovimentacaoEstoque(produto_id, data_hora)`.

### 7.4 Script SQL de referência (PostgreSQL)

```sql
CREATE TABLE usuario (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  perfil VARCHAR(10) NOT NULL CHECK (perfil IN ('DONO','ATENDENTE')),
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE categoria (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(80) UNIQUE NOT NULL
);

CREATE TABLE produto (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  categoria_id INT REFERENCES categoria(id),
  preco_custo NUMERIC(10,2) NOT NULL CHECK (preco_custo >= 0),
  preco_venda NUMERIC(10,2) NOT NULL CHECK (preco_venda >= 0), -- RN02
  quantidade INT NOT NULL DEFAULT 0 CHECK (quantidade >= 0),   -- RN01
  estoque_minimo INT NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE fornecedor (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  telefone VARCHAR(20),
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE venda (
  id SERIAL PRIMARY KEY,
  usuario_id INT NOT NULL REFERENCES usuario(id),
  data_hora TIMESTAMP NOT NULL DEFAULT NOW(),
  total NUMERIC(10,2) NOT NULL
);

CREATE TABLE item_venda (
  id SERIAL PRIMARY KEY,
  venda_id INT NOT NULL REFERENCES venda(id),
  produto_id INT NOT NULL REFERENCES produto(id),
  quantidade INT NOT NULL CHECK (quantidade > 0),
  preco_unitario NUMERIC(10,2) NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL
);

CREATE TABLE movimentacao_estoque (
  id SERIAL PRIMARY KEY,
  produto_id INT NOT NULL REFERENCES produto(id),
  tipo VARCHAR(10) NOT NULL CHECK (tipo IN ('ENTRADA','SAIDA')),
  quantidade INT NOT NULL CHECK (quantidade > 0),
  fornecedor_id INT REFERENCES fornecedor(id),
  usuario_id INT NOT NULL REFERENCES usuario(id),
  venda_id INT REFERENCES venda(id),
  data_hora TIMESTAMP NOT NULL DEFAULT NOW()
);
```

### 7.5 Equivalente em Prisma (ponto de partida)

> Gerado a partir do SQL acima. Revisar antes de rodar a primeira migração.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Perfil {
  DONO
  ATENDENTE
}

enum TipoMovimentacao {
  ENTRADA
  SAIDA
}

model Usuario {
  id            Int                    @id @default(autoincrement())
  nome          String                 @db.VarChar(100)
  email         String                 @unique @db.VarChar(150)
  senhaHash     String                 @map("senha_hash") @db.VarChar(255)
  perfil        Perfil
  ativo         Boolean                @default(true)
  vendas        Venda[]
  movimentacoes MovimentacaoEstoque[]

  @@map("usuario")
}

model Categoria {
  id       Int       @id @default(autoincrement())
  nome     String    @unique @db.VarChar(80)
  produtos Produto[]

  @@map("categoria")
}

model Produto {
  id            Int                   @id @default(autoincrement())
  nome          String                @db.VarChar(120)
  categoriaId   Int?                  @map("categoria_id")
  categoria     Categoria?            @relation(fields: [categoriaId], references: [id])
  precoCusto    Decimal               @map("preco_custo") @db.Decimal(10, 2)
  precoVenda    Decimal               @map("preco_venda") @db.Decimal(10, 2)
  quantidade    Int                   @default(0)
  estoqueMinimo Int                   @default(0) @map("estoque_minimo")
  ativo         Boolean               @default(true)
  itens         ItemVenda[]
  movimentacoes MovimentacaoEstoque[]

  @@index([nome])
  @@map("produto")
}

model Fornecedor {
  id            Int                   @id @default(autoincrement())
  nome          String                @db.VarChar(120)
  telefone      String?               @db.VarChar(20)
  ativo         Boolean               @default(true)
  movimentacoes MovimentacaoEstoque[]

  @@map("fornecedor")
}

model Venda {
  id            Int                   @id @default(autoincrement())
  usuarioId     Int                   @map("usuario_id")
  usuario       Usuario               @relation(fields: [usuarioId], references: [id])
  dataHora      DateTime              @default(now()) @map("data_hora")
  total         Decimal               @db.Decimal(10, 2)
  itens         ItemVenda[]
  movimentacoes MovimentacaoEstoque[]

  @@index([dataHora])
  @@map("venda")
}

model ItemVenda {
  id            Int     @id @default(autoincrement())
  vendaId       Int     @map("venda_id")
  venda         Venda   @relation(fields: [vendaId], references: [id])
  produtoId     Int     @map("produto_id")
  produto       Produto @relation(fields: [produtoId], references: [id])
  quantidade    Int
  precoUnitario Decimal @map("preco_unitario") @db.Decimal(10, 2)
  subtotal      Decimal @db.Decimal(10, 2)

  @@index([produtoId])
  @@map("item_venda")
}

model MovimentacaoEstoque {
  id           Int              @id @default(autoincrement())
  produtoId    Int              @map("produto_id")
  produto      Produto          @relation(fields: [produtoId], references: [id])
  tipo         TipoMovimentacao
  quantidade   Int
  fornecedorId Int?             @map("fornecedor_id")
  fornecedor   Fornecedor?      @relation(fields: [fornecedorId], references: [id])
  usuarioId    Int              @map("usuario_id")
  usuario      Usuario          @relation(fields: [usuarioId], references: [id])
  vendaId      Int?             @map("venda_id")
  venda        Venda?           @relation(fields: [vendaId], references: [id])
  dataHora     DateTime         @default(now()) @map("data_hora")

  @@index([produtoId, dataHora])
  @@map("movimentacao_estoque")
}
```

> Os `CHECK` do SQL (quantidade >= 0, preço >= 0, quantidade > 0) não existem no Prisma. Garanta-os com validação Zod **e** com uma migração SQL manual adicionando as constraints.

---

## 8. API REST

Prefixo `/api`. Autenticação via header `Authorization: Bearer <token>`.

| Método | Rota | Perfil | Descrição | MVP |
|---|---|---|---|---|
| POST | `/api/auth/login` | público | Autentica e devolve o token JWT. | Sim |
| GET | `/api/produtos` | dono, atendente | Lista e busca produtos. | Sim |
| POST | `/api/produtos` | dono | Cadastra produto (RF01). | Sim |
| PUT | `/api/produtos/:id` | dono | Edita produto. | Sim |
| DELETE | `/api/produtos/:id` | dono | Desativa produto (exclusão lógica, RN03). | Sim |
| POST | `/api/estoque/entradas` | dono | Registra entrada de estoque (RF02). | Sim |
| GET | `/api/estoque/alertas` | dono | Produtos com estoque baixo (RF04). | Sim |
| POST | `/api/vendas` | dono, atendente | Registra venda com baixa automática (RF03). | Sim |
| GET | `/api/estoque/movimentacoes` | dono | Histórico de movimentações (RF05). | Não |
| GET | `/api/relatorios/vendas?de=&ate=` | dono | Vendas por período (RF06). | Não |
| GET | `/api/relatorios/mais-vendidos` | dono | Ranking e lucro estimado (RF07). | Não |
| GET, POST | `/api/fornecedores` | dono | Lista e cadastra fornecedores (RF09). | Não |

### Padrão de erro
Resposta JSON padronizada, com código e mensagem legível:

```json
{ "erro": { "codigo": "ESTOQUE_INSUFICIENTE", "mensagem": "Arroz 5kg: disponível 2, solicitado 5." } }
```

| Status | Uso |
|---|---|
| 400 | Falha de validação (Zod), ex.: preço negativo (RN02). |
| 401 | Não autenticado ou senha incorreta. |
| 403 | Perfil sem permissão (RN03). |
| 404 | Recurso não encontrado. |
| 409 | Estoque insuficiente (RN01). |

---

## 9. Interface (protótipos)

### Telas do MVP

| Tela | Histórias | Requisitos | Observações |
|---|---|---|---|
| 1 - Login | HU07 | RF08 | Dois campos e um botão; mensagem clara em caso de erro. |
| 2 - Painel | HU03, HU04 | RF04, RF02 | Vendas do dia e alerta de estoque baixo em destaque; atalhos para Nova venda, Produtos e Entrada de estoque. |
| 3 - Lista de produtos | HU01, HU03 | RF01, RF04 | Busca; etiqueta vermelha "baixo" quando quantidade <= mínimo. |
| 4 - Cadastro de produto | HU01 | RF01, RN02 | Nome, categoria, preço de custo, preço de venda, quantidade, estoque mínimo; obrigatórios validados; preço não aceita negativo. |
| 5 - Nova venda | HU02 | RF03, RN01 | Busca de produto, itens com quantidade e total; bloqueia item acima do estoque e informa o disponível. |
| 6 - Relatório de vendas | HU05, HU06 | RF06, RF07 | Fora do MVP. Filtro por período, total vendido, mais vendidos; somente dono (RN03). |

### Fluxo de navegação
`Login` -> `Painel` -> (`Produtos` -> `Cadastro de produto`) | `Nova venda` | `Relatórios`

### Diretrizes de usabilidade (RNF01)
- Botões grandes e textos legíveis, pensando em uso rápido no balcão.
- Ação principal sempre visível (Nova venda no painel, Salvar nos formulários).
- Vermelho reservado para alertas; azul para ações principais.
- Menu inferior com as três áreas mais usadas: Painel, Produtos e Vender.
- No computador, as mesmas telas se reorganizam em colunas (layout responsivo).

---

## 10. Estrutura do projeto e padrões de desenvolvimento

### Repositório
- GitHub: https://github.com/Breno-Barbosa1/unifacisa-vibe-coding-project.git
- Monorepositório com as pastas `frontend` e `backend`.

```
/
├── PRD.md
├── CLAUDE.md                      (opcional, resumo para o Claude Code)
├── README.md
├── TestCasePlan.md
├── Registro_de_Utilizacao_da_IA.pdf
├── docker-compose.yml
├── frontend/
│   └── src/ (pages, components, services, routes)
└── backend/
    ├── prisma/ (schema.prisma, migrations, seed)
    ├── src/
    │   ├── modules/<modulo>/ (routes, controller, service)
    │   ├── middlewares/ (auth, perfil, validação, erros)
    │   └── app.js, server.js
    └── tests/
```

### Padrões
- **Commits:** Conventional Commits (`feat`, `fix`, `docs`, `refactor`, `test`). Ex.: `feat(vendas): bloqueia venda sem estoque`. Commits pequenos e diários.
- **Branches:** `main` (estável), `develop` (integração) e `feature/*`. Toda alteração entra na `develop` por Pull Request, com revisão.
- **Código:** ESLint e Prettier obrigatórios; JavaScript em camelCase, banco em snake_case, componentes React em PascalCase.
- **Backend:** cada módulo com `routes`, `controller` (entrada e saída) e `service` (regras de negócio). Regras de negócio **somente** no service.
- **Erros:** resposta JSON padronizada (ver seção 8).
- **Segredos:** nunca versionar `.env`; manter apenas `.env.example`.

### `.env.example`
```
DATABASE_URL=postgresql://usuario:senha@localhost:5432/estoquefacil
JWT_SECRET=troque-por-um-segredo-longo
JWT_EXPIRES_IN=8h
FRONTEND_URL=http://localhost:5173
PORT=3000
```

---

## 11. Estratégia de testes (base para o `TestCasePlan.md`)

Ferramentas: Jest + Supertest. Cenários mínimos derivados das regras:

| ID | Cenário | Esperado | Origem |
|---|---|---|---|
| CT01 | Login com credenciais válidas | 200 e token JWT | HU07 |
| CT02 | Login com senha errada | 401, acesso negado | HU07 |
| CT03 | Cadastro de produto com campos válidos | 201; aparece na listagem | HU01 |
| CT04 | Cadastro com campo obrigatório ausente | 400 | HU01 |
| CT05 | Preço de venda negativo | 400, não grava | RN02 |
| CT06 | Atendente tenta excluir produto | 403 | RN03 |
| CT07 | Atendente tenta acessar relatórios | 403 | RN03 |
| CT08 | Dono desativa produto | `ativo = false`; histórico preservado | RN03 |
| CT09 | Entrada de estoque | Quantidade soma; cria movimentação ENTRADA | HU04 |
| CT10 | Venda com estoque suficiente | 201; quantidade baixa; cria SAIDA | HU02 |
| CT11 | Venda com quantidade acima do estoque | 409; nada é gravado | RN01 |
| CT12 | Venda com vários itens e um deles sem estoque | 409; nenhum item é baixado (transação) | RN01 |
| CT13 | Alerta de estoque baixo | Lista ativos com quantidade <= mínimo | RN04 |
| CT14 | Rota protegida sem token | 401 | RF08 |

---

## 12. Uso de IA no desenvolvimento

### Ferramentas
| Ferramenta | Uso | Fase |
|---|---|---|
| Claude | Rascunho de requisitos e histórias de usuário | 1 |
| Claude ou outra IA | Critérios de aceitação e priorização | 1 |
| IA de código (Claude Code, Copilot etc.) | Gerar código e protótipos | 2 e 3 |

### Regras para agentes de IA neste projeto
1. Leia este PRD antes de implementar qualquer funcionalidade.
2. Implemente **apenas** o item pedido, respeitando o escopo do MVP (seção 2).
3. Nunca implemente nota fiscal, integração com maquininha ou loja virtual.
4. Respeite as regras RN01 a RN04 e o padrão de erro da seção 8.
5. Valide toda entrada com Zod e confira o perfil em toda rota protegida.
6. Regras de negócio ficam no `service`; o `controller` só trata entrada e saída.
7. Venda e baixa de estoque devem usar transação (`prisma.$transaction`).
8. Nunca grave segredos no código; use variáveis de ambiente.
9. Todo código gerado deve ser revisado e testado pela equipe antes do commit.

### Registro da utilização da IA (para o `Registro_de_Utilizacao_da_IA.pdf`)
Para cada interação relevante, registrar: **funcionalidade**, **prompt usado**, **resposta gerada** (resumo), **problema encontrado**, **intervenção humana** e **decisão técnica**.

---

## 13. Critérios de pronto (Fase 3)

- [ ] MVP funcionando: login, produtos, entrada de estoque, venda com baixa, alerta.
- [ ] Código versionado no GitHub, com histórico de commits diários e uso de branches.
- [ ] `TestCasePlan.md` no projeto, com cenários, resultados e defeitos corrigidos.
- [ ] `Registro_de_Utilizacao_da_IA.pdf` no projeto.
- [ ] `README.md` com instruções para rodar (Docker Compose, `.env`, migrações, seed).
- [ ] `.env` fora do repositório; `.env.example` presente.

---

## 14. Pendências e inconsistências a resolver

- A Estrutura Técnica lista apenas a branch `main`, mas exige PR para `develop`. Criar `develop` e usar `feature/*`.
- RF01 diz "excluir" produtos, mas a decisão técnica é **exclusão lógica**. Implementar como desativação.
- A Arquitetura (seção 9) deixa em aberto o registro do que a equipe simplificou ou descartou. Preencher durante o desenvolvimento e refletir no registro de IA.
- Criar usuário **dono** inicial por seed, pois não há tela de cadastro de usuários no MVP.
- Decidir se o atendente pode ver o alerta de estoque baixo (hoje a rota é só do dono).
