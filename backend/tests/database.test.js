// Requer banco no ar, migrações aplicadas e `npm run seed` executado.
const prisma = require('../src/lib/prisma');

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Banco de dados', () => {
  test('seed criou dono e atendente', async () => {
    const usuarios = await prisma.usuario.findMany({
      where: { email: { in: ['dono@estoquefacil.com', 'atendente@estoquefacil.com'] } },
    });
    const perfis = usuarios.map((u) => u.perfil).sort();
    expect(perfis).toEqual(['ATENDENTE', 'DONO']);
  });

  test('senha é gravada como hash, nunca em texto', async () => {
    const dono = await prisma.usuario.findUnique({ where: { email: 'dono@estoquefacil.com' } });
    expect(dono.senhaHash).toMatch(/^\$2[aby]\$/);
  });

  test('seed criou categorias', async () => {
    expect(await prisma.categoria.count()).toBeGreaterThanOrEqual(3);
  });

  test('constraint impede estoque negativo (RN01)', async () => {
    await expect(
      prisma.$executeRaw`INSERT INTO produto (nome, preco_custo, preco_venda, quantidade) VALUES ('x', 1, 1, -1)`,
    ).rejects.toThrow();
  });

  test('constraint impede preço de venda negativo (RN02)', async () => {
    await expect(
      prisma.$executeRaw`INSERT INTO produto (nome, preco_custo, preco_venda, quantidade) VALUES ('x', 1, -1, 0)`,
    ).rejects.toThrow();
  });
});
