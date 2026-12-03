const { AppError } = require('../lib/errors');

// RN03: controle de acesso por perfil (DONO / ATENDENTE).
function exigirPerfil(...perfis) {
  return (req, res, next) => {
    if (!req.usuario || !perfis.includes(req.usuario.perfil)) {
      return next(new AppError(403, 'ACESSO_NEGADO', 'Você não tem permissão para esta ação.'));
    }
    return next();
  };
}

module.exports = { exigirPerfil };
