// Requer banco no ar, migrações aplicadas e `npm run seed`.
const { app, request, tokenDe, auth } = require('./helpers');
const prisma = require('../src/lib/prisma');

let dono;
let atendente;
const sufixo = Date.now();

async function criarProduto(extra = {}) {
  const res = await request(app)
    .post('/api/produtos')
    .set(auth(dono))
    .send({
      nome: `Estoque ${sufixo} ${Math.random().toString(36).slice(2, 7)}`,
      precoCusto: 2,
      precoVenda: 4,
      quantidade: 10,
      estoqueMinimo: 3,
      ...extra,
    });
  return res.body;
}

beforeAll(async () => {
  dono = await tokenDe('DONO');
  atendente = await tokenDe('ATENDENTE');
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Entrada de estoque (RF02, HU04)', () => {
  test('CT09 - entrada soma ao estoque e gera movimentação', async () => {
    const produto = await criarProduto();
    const res = await request(app)
      .post('/api/estoque/entradas')
      .set(auth(dono))
      .send({ produtoId: produto.id, quantidade: 5 });
    expect(res.status).toBe(201);
    expect(res.body.produto.quantidade).toBe(15);
    expect(res.body.movimentacao.tipo).toBe('ENTRADA');
  });

  test('quantidade zero ou negativa retorna 400', async () => {
    const produto = await criarProduto();
    const res = await request(app)
      .post('/api/estoque/entradas')
      .set(auth(dono))
      .send({ produtoId: produto.id, quantidade: 0 });
    expect(res.status).toBe(400);
  });

  test('produto inexistente retorna 404', async () => {
    const res = await request(app)
      .post('/api/estoque/entradas')
      .set(auth(dono))
      .send({ produtoId: 99999999, quantidade: 1 });
    expect(res.status).toBe(404);
  });

  test('atendente não registra entrada (rota do dono)', async () => {
    const produto = await criarProduto();
    const res = await request(app)
      .post('/api/estoque/entradas')
      .set(auth(atendente))
      .send({ produtoId: produto.id, quantidade: 1 });
    expect(res.status).toBe(403);
  });
});

describe('Histórico de movimentações (RF05)', () => {
  test('entrada aparece no histórico do produto', async () => {
    const produto = await criarProduto();
    await request(app).post('/api/estoque/entradas').set(auth(dono)).send({ produtoId: produto.id, quantidade: 2 });
    const res = await request(app)
      .get('/api/estoque/movimentacoes')
      .set(auth(dono))
      .query({ produtoId: produto.id });
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.itens[0].tipo).toBe('ENTRADA');
  });
});

describe('Alerta de estoque baixo (RF04, RN04)', () => {
  test('CT13 - lista produtos com quantidade menor ou igual ao mínimo', async () => {
    const baixo = await criarProduto({ quantidade: 2, estoqueMinimo: 5 });
    const igual = await criarProduto({ quantidade: 5, estoqueMinimo: 5 });
    const ok = await criarProduto({ quantidade: 20, estoqueMinimo: 5 });

    const res = await request(app).get('/api/estoque/alertas').set(auth(dono));
    expect(res.status).toBe(200);
    const ids = res.body.map((p) => p.id);
    expect(ids).toContain(baixo.id);
    expect(ids).toContain(igual.id);
    expect(ids).not.toContain(ok.id);
  });

  test('produto desativado não aparece no alerta', async () => {
    const produto = await criarProduto({ quantidade: 0, estoqueMinimo: 5 });
    await request(app).delete(`/api/produtos/${produto.id}`).set(auth(dono));
    const res = await request(app).get('/api/estoque/alertas').set(auth(dono));
    expect(res.body.map((p) => p.id)).not.toContain(produto.id);
  });

  test('atendente não acessa alertas (rota exclusiva do dono)', async () => {
    const res = await request(app).get('/api/estoque/alertas').set(auth(atendente));
    expect(res.status).toBe(403);
  });
});
