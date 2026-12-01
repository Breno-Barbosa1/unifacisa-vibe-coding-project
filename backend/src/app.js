const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { frontendUrl } = require('./config');
const { errorHandler } = require('./middlewares/errorHandler');
const { AppError } = require('./lib/errors');

const app = express();

app.use(helmet());
app.use(cors({ origin: frontendUrl }));
app.use(express.json());

app.get('/api/saude', (req, res) => res.json({ status: 'ok' }));

app.use((req, res, next) => next(new AppError(404, 'ROTA_NAO_ENCONTRADA', 'Rota não encontrada.')));
app.use(errorHandler);

module.exports = app;
