const { ZodError } = require('zod');
const { AppError } = require('../lib/errors');

function formato(codigo, mensagem, detalhes) {
  return { erro: { codigo, mensagem, ...(detalhes && { detalhes }) } };
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    const detalhes = err.issues.map((i) => ({ campo: i.path.join('.'), mensagem: i.message }));
    return res.status(400).json(formato('VALIDACAO', 'Dados inválidos.', detalhes));
  }
  if (err instanceof AppError) {
    return res.status(err.status).json(formato(err.codigo, err.message));
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json(formato('JSON_INVALIDO', 'Corpo da requisição inválido.'));
  }
  console.error(err);
  return res.status(500).json(formato('ERRO_INTERNO', 'Erro interno do servidor.'));
}

module.exports = { errorHandler };
