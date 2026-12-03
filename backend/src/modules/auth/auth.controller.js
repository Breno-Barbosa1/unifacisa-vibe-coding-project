const service = require('./auth.service');

async function login(req, res) {
  const { email, senha } = req.body;
  res.json(await service.login(email, senha));
}

module.exports = { login };
