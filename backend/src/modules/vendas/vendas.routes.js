const router = require('express').Router();
const { z } = require('zod');
const asyncHandler = require('../../lib/asyncHandler');
const { autenticar } = require('../../middlewares/auth');
const { validate } = require('../../middlewares/validate');
const controller = require('./vendas.controller');

const vendaSchema = z.object({
  itens: z
    .array(
      z.object({
        produtoId: z.number().int().positive(),
        quantidade: z.number().int().positive('A quantidade deve ser maior que zero.'),
      }),
    )
    .min(1, 'Adicione ao menos um item.'),
});

router.post('/', autenticar, validate(vendaSchema), asyncHandler(controller.registrar));

module.exports = router;
