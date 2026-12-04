const service = require('./estoque.service');

async function registrarEntrada(req, res) {
  res.status(201).json(await service.registrarEntrada(req.body, req.usuario.id));
}

async function alertas(req, res) {
  res.json(await service.alertas());
}

async function movimentacoes(req, res) {
  res.json(await service.movimentacoes(req.query));
}

module.exports = { registrarEntrada, alertas, movimentacoes };
