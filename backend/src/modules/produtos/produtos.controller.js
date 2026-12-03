const service = require('./produtos.service');

async function listar(req, res) {
  res.json(await service.listar(req.query));
}

async function criar(req, res) {
  res.status(201).json(await service.criar(req.body));
}

async function atualizar(req, res) {
  res.json(await service.atualizar(req.params.id, req.body));
}

async function desativar(req, res) {
  await service.desativar(req.params.id);
  res.status(204).send();
}

module.exports = { listar, criar, atualizar, desativar };
