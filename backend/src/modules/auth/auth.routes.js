const router = require('express').Router();
const { z } = require('zod');
const asyncHandler = require('../../lib/asyncHandler');
const { validate } = require('../../middlewares/validate');
const controller = require('./auth.controller');

const loginSchema = z.object({
  email: z.string().email('E-mail inválido.').max(150),
  senha: z.string().min(1, 'Informe a senha.').max(100),
});

router.post('/login', validate(loginSchema), asyncHandler(controller.login));

module.exports = router;
