const prisma = require('../../lib/prisma');
const { AppError } = require('../../lib/errors');

const serializar = (p) => ({
  ...p,
  precoCusto: Number(p.precoCusto),
  precoVenda: Number(p.precoVenda),
});

async function garantirCategoria(categoriaId) {
  if (categoriaId == null) return;
  const cat = await prisma.categoria.findUnique({ where: { id: categoriaId } });
  if (!cat) throw new AppError(404, 'CATEGORIA_NAO_ENCONTRADA', 'Categoria não encontrada.');
}

async function buscarAtivo(id) {
  const produto = await prisma.produto.findFirst({ where: { id, ativo: true } });
  if (!produto) throw new AppError(404, 'PRODUTO_NAO_ENCONTRADO', 'Produto não encontrado.');
  return produto;
}

async function listar({ busca, page, limit }) {
  const where = {
    ativo: true,
    ...(busca && { nome: { contains: busca, mode: 'insensitive' } }),
  };
  const [itens, total] = await Promise.all([
    prisma.produto.findMany({
      where,
      orderBy: { nome: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { categoria: { select: { id: true, nome: true } } },
    }),
    prisma.produto.count({ where }),
  ]);
  return { itens: itens.map(serializar), total, page, limit };
}

async function criar(dados) {
  await garantirCategoria(dados.categoriaId);
  return serializar(await prisma.produto.create({ data: dados }));
}

async function atualizar(id, dados) {
  await buscarAtivo(id);
  await garantirCategoria(dados.categoriaId);
  return serializar(await prisma.produto.update({ where: { id }, data: dados }));
}

// Exclusão lógica: preserva o histórico de vendas e movimentações (decisão técnica do PRD).
async function desativar(id) {
  await buscarAtivo(id);
  await prisma.produto.update({ where: { id }, data: { ativo: false } });
}

module.exports = { listar, criar, atualizar, desativar, serializar };
