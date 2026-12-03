const router = require('express').Router();
const { z } = require('zod');
const asyncHandler = require('../../lib/asyncHandler');
const { autenticar } = require('../../middlewares/auth');
const { exigirPerfil } = require('../../middlewares/perfil');
const { validate } = require('../../middlewares/validate');
const controller = require('./estoque.controller');

const entradaSchema = z.object({
  produtoId: z.number().int().positive(),
  quantidade: z.number().int().positive('A quantidade deve ser maior que zero.'),
  fornecedorId: z.number().int().positive().optional(),
});

const movimentacoesSchema = z.object({
  produtoId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

router.use(autenticar, exigirPerfil('DONO'));

router.post('/entradas', validate(entradaSchema), asyncHandler(controller.registrarEntrada));
router.get('/alertas', asyncHandler(controller.alertas));
router.get(
  '/movimentacoes',
  validate(movimentacoesSchema, 'query'),
  asyncHandler(controller.movimentacoes),
);

module.exports = router;
