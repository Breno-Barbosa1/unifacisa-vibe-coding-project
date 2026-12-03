const prisma = require('../../lib/prisma');
const { AppError } = require('../../lib/errors');

const emCentavos = (valor) => Math.round(Number(valor) * 100);

// Soma quantidades quando o mesmo produto aparece mais de uma vez na venda.
function agruparItens(itens) {
  const mapa = new Map();
  for (const { produtoId, quantidade } of itens) {
    mapa.set(produtoId, (mapa.get(produtoId) || 0) + quantidade);
  }
  return [...mapa].map(([produtoId, quantidade]) => ({ produtoId, quantidade }));
}

// RF03 / RN01: venda + itens + baixa de estoque + movimentações em UMA transação.
// Qualquer erro dentro do callback desfaz tudo (nada é gravado).
async function registrar(itensEntrada, usuarioId) {
  const itens = agruparItens(itensEntrada);
  const ids = itens.map((i) => i.produtoId);

  const venda = await prisma.$transaction(async (tx) => {
    const produtos = await tx.produto.findMany({ where: { id: { in: ids }, ativo: true } });
    const porId = new Map(produtos.map((p) => [p.id, p]));

    let totalCentavos = 0;
    const itensVenda = [];

    for (const { produtoId, quantidade } of itens) {
      const produto = porId.get(produtoId);
      if (!produto) {
        throw new AppError(404, 'PRODUTO_NAO_ENCONTRADO', `Produto ${produtoId} não encontrado.`);
      }

      // Baixa condicional: só atualiza se ainda houver estoque suficiente.
      // Evita estoque negativo mesmo com duas vendas simultâneas.
      const { count } = await tx.produto.updateMany({
        where: { id: produtoId, quantidade: { gte: quantidade } },
        data: { quantidade: { decrement: quantidade } },
      });
      if (count === 0) {
        const atual = await tx.produto.findUnique({ where: { id: produtoId } });
        throw new AppError(
          409,
          'ESTOQUE_INSUFICIENTE',
          `${produto.nome}: disponível ${atual.quantidade}, solicitado ${quantidade}.`,
        );
      }

      const subtotal = emCentavos(produto.precoVenda) * quantidade;
      totalCentavos += subtotal;
      itensVenda.push({
        produtoId,
        quantidade,
        precoUnitario: produto.precoVenda, // copia o preço do momento da venda
        subtotal: subtotal / 100,
      });
    }

    const criada = await tx.venda.create({
      data: { usuarioId, total: totalCentavos / 100, itens: { create: itensVenda } },
      include: { itens: true },
    });

    await tx.movimentacaoEstoque.createMany({
      data: itens.map(({ produtoId, quantidade }) => ({
        produtoId,
        tipo: 'SAIDA',
        quantidade,
        usuarioId,
        vendaId: criada.id,
      })),
    });

    return criada;
  });

  // Alerta de estoque baixo entre os produtos vendidos (RN04).
  const aposVenda = await prisma.produto.findMany({ where: { id: { in: ids } } });
  const alertas = aposVenda
    .filter((p) => p.quantidade <= p.estoqueMinimo)
    .map((p) => ({ id: p.id, nome: p.nome, quantidade: p.quantidade, estoqueMinimo: p.estoqueMinimo }));

  return {
    id: venda.id,
    dataHora: venda.dataHora,
    total: Number(venda.total),
    itens: venda.itens.map((i) => ({
      produtoId: i.produtoId,
      quantidade: i.quantidade,
      precoUnitario: Number(i.precoUnitario),
      subtotal: Number(i.subtotal),
    })),
    alertas,
  };
}

module.exports = { registrar };
