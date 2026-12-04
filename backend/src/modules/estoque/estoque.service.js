const prisma = require('../../lib/prisma');
const { AppError } = require('../../lib/errors');
const { serializar } = require('../produtos/produtos.service');

// RF02: soma ao estoque e registra a movimentação, tudo na mesma transação.
async function registrarEntrada({ produtoId, quantidade, fornecedorId }, usuarioId) {
  return prisma.$transaction(async (tx) => {
    const produto = await tx.produto.findFirst({ where: { id: produtoId, ativo: true } });
    if (!produto) throw new AppError(404, 'PRODUTO_NAO_ENCONTRADO', 'Produto não encontrado.');

    if (fornecedorId != null) {
      const fornecedor = await tx.fornecedor.findFirst({ where: { id: fornecedorId, ativo: true } });
      if (!fornecedor) {
        throw new AppError(404, 'FORNECEDOR_NAO_ENCONTRADO', 'Fornecedor não encontrado.');
      }
    }

    const atualizado = await tx.produto.update({
      where: { id: produtoId },
      data: { quantidade: { increment: quantidade } },
    });
    const movimentacao = await tx.movimentacaoEstoque.create({
      data: { produtoId, tipo: 'ENTRADA', quantidade, fornecedorId, usuarioId },
    });
    return { produto: serializar(atualizado), movimentacao };
  });
}

// RF04 / RN04: produtos ativos com quantidade menor ou igual ao estoque mínimo.
async function alertas() {
  const produtos = await prisma.produto.findMany({
    where: { ativo: true, quantidade: { lte: prisma.produto.fields.estoqueMinimo } },
    orderBy: { quantidade: 'asc' },
  });
  return produtos.map(serializar);
}

// RF05: histórico de movimentações.
async function movimentacoes({ produtoId, page, limit }) {
  const where = produtoId ? { produtoId } : {};
  const [itens, total] = await Promise.all([
    prisma.movimentacaoEstoque.findMany({
      where,
      orderBy: { dataHora: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: { produto: { select: { id: true, nome: true } } },
    }),
    prisma.movimentacaoEstoque.count({ where }),
  ]);
  return { itens, total, page, limit };
}

module.exports = { registrarEntrada, alertas, movimentacoes };
