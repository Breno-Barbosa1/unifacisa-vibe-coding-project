const router = require('express').Router();
const prisma = require('../../lib/prisma');
const asyncHandler = require('../../lib/asyncHandler');
const { autenticar } = require('../../middlewares/auth');

// Somente leitura: o formulário de produto precisa listar as categorias.
router.get(
  '/',
  autenticar,
  asyncHandler(async (req, res) => {
    res.json(await prisma.categoria.findMany({ orderBy: { nome: 'asc' } }));
  }),
);

module.exports = router;
