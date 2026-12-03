const service = require('./vendas.service');

async function registrar(req, res) {
  res.status(201).json(await service.registrar(req.body.itens, req.usuario.id));
}

module.exports = { registrar };
