const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { AppError } = require('../lib/errors');

function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new AppError(401, 'NAO_AUTENTICADO', 'Faça login para continuar.'));
  }
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.usuario = { id: Number(payload.sub), perfil: payload.perfil };
    return next();
  } catch {
    return next(new AppError(401, 'TOKEN_INVALIDO', 'Sessão expirada ou inválida.'));
  }
}

module.exports = { autenticar };
