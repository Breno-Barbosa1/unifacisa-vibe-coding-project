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
      nome: `Venda ${sufixo} ${Math.random().toString(36).slice(2, 7)}`,
      precoCusto: 3,
      precoVenda: 5,
      quantidade: 10,
      estoqueMinimo: 4,
      ...extra,
    });
  return res.body;
}

const vender = (token, itens) => request(app).post('/api/vendas').set(auth(token)).send({ itens });
const estoqueDe = async (id) => (await prisma.produto.findUnique({ where: { id } })).quantidade;

beforeAll(async () => {
  dono = await tokenDe('DONO');
  atendente = await tokenDe('ATENDENTE');
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Registro de venda (RF03, HU02, RN01)', () => {
  test('CT10 - venda com estoque suficiente baixa a quantidade e gera saída', async () => {
    const p = await criarProduto();
    const res = await vender(atendente, [{ produtoId: p.id, quantidade: 2 }]);
    expect(res.status).toBe(201);
    expect(res.body.total).toBe(10);
    expect(res.body.itens[0].precoUnitario).toBe(5);
    expect(await estoqueDe(p.id)).toBe(8);

    const saidas = await prisma.movimentacaoEstoque.count({
      where: { vendaId: res.body.id, tipo: 'SAIDA' },
    });
    expect(saidas).toBe(1);
  });

  test('CT11 - quantidade acima do estoque retorna 409 e não grava nada (RN01)', async () => {
    const p = await criarProduto({ quantidade: 3 });
    const vendasAntes = await prisma.venda.count();
    const res = await vender(atendente, [{ produtoId: p.id, quantidade: 4 }]);
    expect(res.status).toBe(409);
    expect(res.body.erro.codigo).toBe('ESTOQUE_INSUFICIENTE');
    expect(res.body.erro.mensagem).toContain('disponível 3');
    expect(await estoqueDe(p.id)).toBe(3);
    expect(await prisma.venda.count()).toBe(vendasAntes);
  });

  test('CT12 - se um item falha, nenhum item é baixado (transação)', async () => {
    const a = await criarProduto({ quantidade: 10 });
    const b = await criarProduto({ quantidade: 1 });
    const res = await vender(atendente, [
      { produtoId: a.id, quantidade: 2 },
      { produtoId: b.id, quantidade: 5 },
    ]);
    expect(res.status).toBe(409);
    expect(await estoqueDe(a.id)).toBe(10);
    expect(await estoqueDe(b.id)).toBe(1);
  });

  test('venda de todo o estoque disponível é permitida', async () => {
    const p = await criarProduto({ quantidade: 3 });
    const res = await vender(dono, [{ produtoId: p.id, quantidade: 3 }]);
    expect(res.status).toBe(201);
    expect(await estoqueDe(p.id)).toBe(0);
  });

  test('o mesmo produto repetido na venda tem as quantidades somadas', async () => {
    const p = await criarProduto({ quantidade: 5 });
    const res = await vender(atendente, [
      { produtoId: p.id, quantidade: 2 },
      { produtoId: p.id, quantidade: 2 },
    ]);
    expect(res.status).toBe(201);
    expect(res.body.itens).toHaveLength(1);
    expect(res.body.itens[0].quantidade).toBe(4);
    expect(await estoqueDe(p.id)).toBe(1);
  });

  test('a venda devolve alerta quando o estoque fica no mínimo ou abaixo (RN04)', async () => {
    const p = await criarProduto({ quantidade: 10, estoqueMinimo: 4 });
    const res = await vender(atendente, [{ produtoId: p.id, quantidade: 6 }]);
    expect(res.status).toBe(201);
    expect(res.body.alertas.map((a) => a.id)).toContain(p.id);
  });

  test('produto inexistente retorna 404', async () => {
    const res = await vender(atendente, [{ produtoId: 99999999, quantidade: 1 }]);
    expect(res.status).toBe(404);
  });

  test('venda sem itens retorna 400', async () => {
    const res = await vender(atendente, []);
    expect(res.status).toBe(400);
  });

  test('quantidade zero retorna 400', async () => {
    const p = await criarProduto();
    const res = await vender(atendente, [{ produtoId: p.id, quantidade: 0 }]);
    expect(res.status).toBe(400);
  });

  test('venda sem token retorna 401', async () => {
    const res = await request(app).post('/api/vendas').send({ itens: [] });
    expect(res.status).toBe(401);
  });

  test('duas vendas simultâneas não deixam o estoque negativo', async () => {
    const p = await criarProduto({ quantidade: 5 });
    const [r1, r2] = await Promise.all([
      vender(atendente, [{ produtoId: p.id, quantidade: 4 }]),
      vender(dono, [{ produtoId: p.id, quantidade: 4 }]),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
    expect(await estoqueDe(p.id)).toBe(1);
  });
});
