const router = require('express').Router();
const { z } = require('zod');
const asyncHandler = require('../../lib/asyncHandler');
const { autenticar } = require('../../middlewares/auth');
const { exigirPerfil } = require('../../middlewares/perfil');
const { validate } = require('../../middlewares/validate');
const controller = require('./produtos.controller');

const produtoSchema = z.object({
  nome: z.string().trim().min(1, 'Informe o nome.').max(120),
  categoriaId: z.number().int().positive().nullable().optional(),
  precoCusto: z.number().min(0, 'O preço de custo não pode ser negativo.'),
  precoVenda: z.number().min(0, 'O preço de venda não pode ser negativo.'), // RN02
  quantidade: z.number().int().min(0, 'A quantidade não pode ser negativa.').default(0),
  estoqueMinimo: z.number().int().min(0).default(0),
});

const atualizacaoSchema = produtoSchema.partial().refine((d) => Object.keys(d).length > 0, {
  message: 'Informe ao menos um campo.',
});

const idSchema = z.object({ id: z.coerce.number().int().positive() });

const listaSchema = z.object({
  busca: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

router.use(autenticar);

router.get('/', validate(listaSchema, 'query'), asyncHandler(controller.listar));
router.post('/', exigirPerfil('DONO'), validate(produtoSchema), asyncHandler(controller.criar));
router.put(
  '/:id',
  exigirPerfil('DONO'),
  validate(idSchema, 'params'),
  validate(atualizacaoSchema),
  asyncHandler(controller.atualizar),
);
router.delete(
  '/:id',
  exigirPerfil('DONO'),
  validate(idSchema, 'params'),
  asyncHandler(controller.desativar),
);

module.exports = router;
