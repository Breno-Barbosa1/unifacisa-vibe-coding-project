// Requer banco no ar, migrações aplicadas e `npm run seed`.
const { app, request, tokenDe, auth } = require('./helpers');
const prisma = require('../src/lib/prisma');

let dono;
let atendente;
const sufixo = Date.now();
const novo = (extra = {}) => ({
  nome: `Produto ${sufixo} ${Math.random().toString(36).slice(2, 7)}`,
  precoCusto: 3,
  precoVenda: 5,
  quantidade: 10,
  estoqueMinimo: 2,
  ...extra,
});

beforeAll(async () => {
  dono = await tokenDe('DONO');
  atendente = await tokenDe('ATENDENTE');
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Produtos (RF01, RN02, RN03)', () => {
  test('CT14 - rota protegida sem token retorna 401', async () => {
    const res = await request(app).get('/api/produtos');
    expect(res.status).toBe(401);
  });

  test('CT03 - dono cadastra produto e ele aparece na listagem', async () => {
    const dados = novo();
    const criado = await request(app).post('/api/produtos').set(auth(dono)).send(dados);
    expect(criado.status).toBe(201);
    expect(criado.body.precoVenda).toBe(5);

    const lista = await request(app).get('/api/produtos').set(auth(atendente)).query({ busca: dados.nome });
    expect(lista.status).toBe(200);
    expect(lista.body.itens.map((p) => p.id)).toContain(criado.body.id);
  });

  test('CT04 - campo obrigatório ausente retorna 400', async () => {
    const res = await request(app).post('/api/produtos').set(auth(dono)).send({ precoCusto: 1, precoVenda: 2 });
    expect(res.status).toBe(400);
  });

  test('CT05 - preço de venda negativo é rejeitado (RN02)', async () => {
    const res = await request(app).post('/api/produtos').set(auth(dono)).send(novo({ precoVenda: -1 }));
    expect(res.status).toBe(400);
  });

  test('quantidade negativa é rejeitada', async () => {
    const res = await request(app).post('/api/produtos').set(auth(dono)).send(novo({ quantidade: -5 }));
    expect(res.status).toBe(400);
  });

  test('atendente não pode cadastrar produto (RN03)', async () => {
    const res = await request(app).post('/api/produtos').set(auth(atendente)).send(novo());
    expect(res.status).toBe(403);
  });

  test('dono edita produto', async () => {
    const { body } = await request(app).post('/api/produtos').set(auth(dono)).send(novo());
    const res = await request(app).put(`/api/produtos/${body.id}`).set(auth(dono)).send({ precoVenda: 9.5 });
    expect(res.status).toBe(200);
    expect(res.body.precoVenda).toBe(9.5);
  });

  test('editar produto inexistente retorna 404', async () => {
    const res = await request(app).put('/api/produtos/99999999').set(auth(dono)).send({ precoVenda: 1 });
    expect(res.status).toBe(404);
  });

  test('CT06 - atendente não pode excluir produto (RN03)', async () => {
    const { body } = await request(app).post('/api/produtos').set(auth(dono)).send(novo());
    const res = await request(app).delete(`/api/produtos/${body.id}`).set(auth(atendente));
    expect(res.status).toBe(403);
  });

  test('CT08 - dono desativa produto (exclusão lógica) e o registro é preservado', async () => {
    const { body } = await request(app).post('/api/produtos').set(auth(dono)).send(novo());
    const res = await request(app).delete(`/api/produtos/${body.id}`).set(auth(dono));
    expect(res.status).toBe(204);

    const noBanco = await prisma.produto.findUnique({ where: { id: body.id } });
    expect(noBanco.ativo).toBe(false);

    const lista = await request(app).get('/api/produtos').set(auth(dono)).query({ busca: body.nome });
    expect(lista.body.itens.map((p) => p.id)).not.toContain(body.id);
  });

  test('lista de categorias disponível para o atendente', async () => {
    const res = await request(app).get('/api/categorias').set(auth(atendente));
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(3);
  });
});
