# Plano e Casos de Teste - EstoqueFácil

Equipe: Breno de Oliveira Barbosa | Fase 3 - Desenvolvimento, Integração e Garantia da Qualidade | Data: 3 de dezembro de 2026

## 1. Objetivo e escopo

Validar que o backend do MVP do EstoqueFácil cumpre os requisitos e regras de negócio definidos nas Fases 1 e 2 (ver `PRD.md`).

**Dentro do escopo (MVP, PB01 a PB05):** login com perfis, cadastro de produtos, entrada de estoque, venda com baixa automática e alerta de estoque baixo, além do histórico de movimentações e da listagem de categorias.

**Fora do escopo desta entrega:** relatórios de vendas e mais vendidos (RF06, RF07), fornecedores (RF09), interface web (frontend), testes de carga (RNF03) e verificação do backup (RNF05).

## 2. Ambiente de teste

| Item | Valor |
|---|---|
| Executor | Jest 29 + Supertest 7 |
| Tipo | Testes de integração: requisições HTTP reais à API, com banco real |
| Banco | PostgreSQL 15 (Docker Compose), com as migrações do Prisma aplicadas |
| Dados iniciais | `npm run seed` (usuário dono, usuário atendente e categorias) |
| Execução | Sequencial (`jest --runInBand`), pois os testes compartilham o banco |

### Como executar

```bash
docker compose up -d
cd backend
npx prisma migrate dev
npm run seed
npm test -- --verbose
```

Os testes criam seus próprios produtos (com nome único por execução), então podem ser repetidos sem limpar o banco.

## 3. Estratégia

- Cada regra de negócio (RN01 a RN04) e cada perfil (dono e atendente) tem ao menos um caso de teste.
- Para cada funcionalidade há caso de sucesso, de validação de entrada (400), de permissão (401 e 403) e de recurso inexistente (404).
- A venda tem testes específicos de integridade: falha em um item não pode baixar os demais (transação) e vendas simultâneas não podem gerar estoque negativo.
- As constraints do banco (`CHECK`) são testadas diretamente no PostgreSQL, independentemente da validação da API.

**Critério geral de aprovação:** o status HTTP e o conteúdo da resposta são exatamente os esperados, e o estado do banco após a operação confere com o esperado (por exemplo, estoque inalterado após uma venda recusada).

## 4. Casos de teste

### 4.1 Servidor (`tests/saude.test.js`)

| ID | Requisito | Cenário | Entrada | Resultado esperado | Critério de validação |
|---|---|---|---|---|---|
| CT43 | - | Verificar que a API está no ar | `GET /api/saude` | 200 com `{"status":"ok"}` | Status e corpo |
| CT44 | Padrão de erros | Rota inexistente | `GET /api/nao-existe` | 404 com `erro.codigo = ROTA_NAO_ENCONTRADA` | Status e formato de erro padronizado |

### 4.2 Banco de dados (`tests/database.test.js`)

| ID | Requisito | Cenário | Entrada | Resultado esperado | Critério de validação |
|---|---|---|---|---|---|
| CT38 | RF08 | Seed cria os dois perfis | Consulta aos usuários do seed | Existem um DONO e um ATENDENTE | Perfis retornados |
| CT39 | RNF04 | Senha armazenada com hash | Consulta ao usuário dono | `senhaHash` começa com o prefixo bcrypt (`$2...`) | Formato do hash |
| CT40 | RF01 | Seed cria categorias | Contagem de categorias | Pelo menos 3 | Contagem |
| CT41 | RN01 | Banco impede estoque negativo | `INSERT` direto com quantidade -1 | Erro do banco (violação de `CHECK`) | Exceção lançada |
| CT42 | RN02 | Banco impede preço de venda negativo | `INSERT` direto com preço -1 | Erro do banco (violação de `CHECK`) | Exceção lançada |

### 4.3 Login (`tests/auth.test.js`)

| ID | Requisito | Cenário | Entrada | Resultado esperado | Critério de validação |
|---|---|---|---|---|---|
| CT01 | HU07, RF08 | Login do dono com credenciais válidas | E-mail e senha do dono | 200, token JWT com perfil DONO, sem `senhaHash` na resposta | Status, token decodificado, corpo sem hash |
| CT15 | RF08 | Login do atendente | E-mail e senha do atendente | 200, perfil ATENDENTE | Perfil retornado |
| CT02 | HU07 | Senha errada | E-mail válido, senha incorreta | 401, `CREDENCIAIS_INVALIDAS` | Status e código |
| CT16 | HU07, RNF04 | E-mail inexistente | E-mail que não existe | 401, mesma resposta da senha errada (não revela quais e-mails existem) | Status e código idênticos ao CT02 |
| CT17 | Validação | E-mail em formato inválido | `nao-e-email` | 400, `VALIDACAO` | Status e código |
| CT18 | Validação | Corpo vazio | `{}` | 400 | Status |

### 4.4 Produtos (`tests/produtos.test.js`)

| ID | Requisito | Cenário | Entrada | Resultado esperado | Critério de validação |
|---|---|---|---|---|---|
| CT14 | RF08 | Rota protegida sem token | `GET /api/produtos` sem cabeçalho | 401 | Status |
| CT03 | HU01, RF01 | Dono cadastra produto | Produto válido | 201; produto aparece na listagem (visível ao atendente) | Status e presença na busca |
| CT04 | HU01 | Campo obrigatório ausente | Produto sem nome | 400 | Status |
| CT05 | RN02 | Preço de venda negativo | `precoVenda = -1` | 400, nada é gravado | Status |
| CT19 | RF01 | Quantidade negativa | `quantidade = -5` | 400 | Status |
| CT20 | RN03 | Atendente tenta cadastrar produto | `POST /api/produtos` com token de atendente | 403 | Status |
| CT21 | RF01 | Dono edita produto | `PUT` com novo preço | 200, preço atualizado | Status e valor |
| CT22 | RF01 | Editar produto inexistente | `PUT /api/produtos/99999999` | 404 | Status |
| CT06 | RN03 | Atendente tenta excluir produto | `DELETE` com token de atendente | 403 | Status |
| CT08 | RN03, RF01 | Dono desativa produto (exclusão lógica) | `DELETE` com token de dono | 204; registro continua no banco com `ativo = false`; some da listagem | Status, estado no banco e listagem |
| CT23 | RF01 | Listar categorias | `GET /api/categorias` (atendente) | 200 com pelo menos 3 categorias | Status e contagem |

### 4.5 Estoque (`tests/estoque.test.js`)

| ID | Requisito | Cenário | Entrada | Resultado esperado | Critério de validação |
|---|---|---|---|---|---|
| CT09 | HU04, RF02 | Entrada de estoque | Produto com 10 un.; entrada de 5 | 201; quantidade 15; movimentação do tipo ENTRADA | Status, quantidade e tipo |
| CT24 | RF02 | Entrada com quantidade zero | `quantidade = 0` | 400 | Status |
| CT25 | RF02 | Entrada em produto inexistente | `produtoId = 99999999` | 404 | Status |
| CT26 | RN03 | Atendente tenta registrar entrada | Token de atendente | 403 | Status |
| CT27 | RF05 | Histórico de movimentações | Entrada de 2 un.; consulta por produto | 200; 1 movimentação ENTRADA | Total e tipo |
| CT13 | HU03, RF04, RN04 | Alerta de estoque baixo | Produtos com quantidade menor que, igual e maior que o mínimo | Lista inclui os dois primeiros e não inclui o terceiro | Presença e ausência na lista |
| CT28 | RF04 | Produto desativado no alerta | Produto com estoque zerado e depois desativado | Não aparece na lista de alertas | Ausência na lista |
| CT29 | RN03 | Atendente acessa alertas | Token de atendente | 403 (rota exclusiva do dono) | Status |

### 4.6 Vendas (`tests/vendas.test.js`)

| ID | Requisito | Cenário | Entrada | Resultado esperado | Critério de validação |
|---|---|---|---|---|---|
| CT10 | HU02, RF03 | Venda com estoque suficiente | 2 un. de produto com 10 un. a R$ 5,00 | 201; total 10; estoque 8; 1 movimentação SAIDA ligada à venda | Status, total, estoque e movimentação |
| CT11 | RN01 | Quantidade acima do estoque | 4 un. de produto com 3 un. | 409 `ESTOQUE_INSUFICIENTE`, mensagem com a quantidade disponível; estoque e vendas inalterados | Status, mensagem e estado do banco |
| CT12 | RN01 | Um item sem estoque em venda de dois itens | Item A (ok) e item B (acima do estoque) | 409; nenhum dos dois itens é baixado (transação) | Estoque dos dois itens inalterado |
| CT30 | RN01 | Vender todo o estoque | 3 un. de produto com 3 un. | 201; estoque 0 | Status e estoque |
| CT31 | RF03 | Mesmo produto repetido na venda | Duas linhas de 2 un. do mesmo produto | 201; um único item com quantidade 4 | Itens e estoque |
| CT32 | RN04 | Alerta devolvido pela venda | Produto com 10 un. e mínimo 4; venda de 6 | 201; `alertas` contém o produto | Corpo da resposta |
| CT33 | RF03 | Produto inexistente | `produtoId = 99999999` | 404 | Status |
| CT34 | Validação | Venda sem itens | `itens = []` | 400 | Status |
| CT35 | Validação | Quantidade zero | `quantidade = 0` | 400 | Status |
| CT36 | RF08 | Venda sem token | `POST /api/vendas` sem cabeçalho | 401 | Status |
| CT37 | RN01 | Duas vendas simultâneas do mesmo produto | Produto com 5 un.; duas vendas de 4 un. ao mesmo tempo | Uma retorna 201 e a outra 409; estoque final 1 | Status das duas respostas e estoque final |

### 4.7 Caso previsto e não executado

| ID | Requisito | Cenário | Motivo |
|---|---|---|---|
| CT07 | RN03, RF06 | Atendente tenta acessar relatórios | Relatórios (PB06) estão fora do MVP desta entrega |

**Total de casos automatizados:** 43 (CT01 a CT06, CT08 a CT44, exceto CT07).

## 5. Evidências de execução

> Preencher com o resultado real da execução na máquina da equipe.

### 5.1 Resumo

| Data e hora | Comando | Total | Passaram | Falharam | Observações |
|---|---|---|---|---|---|
| _preencher_ | `npm test -- --verbose` | _preencher_ | _preencher_ | _preencher_ | _preencher_ |

### 5.2 Saída do Jest

```
(cole aqui a saída completa do comando npm test -- --verbose)
```

## 6. Defeitos identificados e correções

Defeitos de ambiente, segurança e configuração encontrados durante o desenvolvimento (Fase 3), com a correção aplicada.

| ID | Onde foi encontrado | Descrição | Causa | Correção | Verificação |
|---|---|---|---|---|---|
| D01 | `npm install` no Windows | A instalação falhou no pacote `bcrypt` (binário nativo não baixado e compilação exige Visual Studio com C++) | Dependência nativa gerada pela IA, incompatível com o ambiente da equipe | Troca de `bcrypt` por `bcryptjs` (mesmo algoritmo, JavaScript puro) em `package.json` e no código | `npm install` e `npm test` concluídos com sucesso |
| D02 | Pull request no GitHub (GitGuardian) | Alerta de senha fixa (`POSTGRES_PASSWORD`) no `docker-compose.yml` | Senha escrita diretamente no arquivo versionado | Compose passou a ler as credenciais de variáveis de ambiente (`.env` fora do Git, `.env.example` com placeholders); histórico da branch reescrito | Novo push sem a senha no código |
| D03 | Revisão do seed | O seed gerado criava usuários com senhas escritas no código | Senhas de exemplo fixas no script | Senhas lidas de `SEED_DONO_SENHA` e `SEED_ATENDENTE_SENHA` no `.env`; o seed falha com mensagem clara se faltarem | Testes de login usam as senhas do `.env` |
| D04 | `prisma migrate dev` | Erro de autenticação (`P1000`) mesmo com senhas iguais nos dois `.env` | O volume do Docker guardou a senha antiga; `POSTGRES_PASSWORD` só vale na criação do banco | `docker compose down -v` e novo `docker compose up -d` | Migração aplicada com sucesso |
| D05 | `npm run seed` | `Can't reach database server at localhost:5433` | Container parado após a retomada do trabalho e/ou porta do `.env` diferente da publicada no `docker-compose.yml` | Subir o container e alinhar a porta do `docker-compose.yml` com a do `DATABASE_URL` | `docker compose ps` com o container em execução e seed concluído |

Outros defeitos encontrados na execução dos testes automatizados devem ser acrescentados a esta tabela, com o comportamento antes e depois da correção.

## 7. Rastreabilidade

| Requisito ou regra | Casos de teste |
|---|---|
| RF01 (produtos) | CT03, CT04, CT19, CT21, CT22, CT08, CT23, CT40 |
| RF02 (entrada de estoque) | CT09, CT24, CT25 |
| RF03 (venda com baixa) | CT10, CT31, CT33 |
| RF04 (alerta de estoque baixo) | CT13, CT28 |
| RF05 (histórico) | CT27 |
| RF08 (login e perfis) | CT01, CT15, CT14, CT36, CT38 |
| RN01 (sem venda acima do estoque) | CT11, CT12, CT30, CT37, CT41 |
| RN02 (preço não negativo) | CT05, CT42 |
| RN03 (permissões do dono) | CT06, CT08, CT20, CT26, CT29 |
| RN04 (alerta no limite) | CT13, CT32 |
| RNF04 (senha com hash) | CT39, CT16 |

## 8. Limitações

- O tempo de resposta (RNF03) e o backup (RNF05) não foram medidos.
- Relatórios, mais vendidos e fornecedores não foram implementados nesta entrega.
- O JWT não tem revogação imediata (limitação já registrada na Arquitetura); a mitigação é a expiração do token.