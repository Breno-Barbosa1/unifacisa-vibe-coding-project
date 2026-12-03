const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { frontendUrl } = require('./config');
const { errorHandler } = require('./middlewares/errorHandler');
const { AppError } = require('./lib/errors');

const app = express();

app.use(helmet());
app.use(cors({ origin: frontendUrl }));
app.use(express.json());

// Limite de tentativas de login (seção de segurança do PRD).
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (req, res, next) =>
    next(new AppError(429, 'MUITAS_TENTATIVAS', 'Muitas tentativas. Tente novamente mais tarde.')),
});

app.get('/api/saude', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/produtos', require('./modules/produtos/produtos.routes'));
app.use('/api/categorias', require('./modules/categorias/categorias.routes'));
app.use('/api/estoque', require('./modules/estoque/estoque.routes'));
app.use('/api/vendas', require('./modules/vendas/vendas.routes'));

app.use((req, res, next) => next(new AppError(404, 'ROTA_NAO_ENCONTRADA', 'Rota não encontrada.')));
app.use(errorHandler);

module.exports = app;
