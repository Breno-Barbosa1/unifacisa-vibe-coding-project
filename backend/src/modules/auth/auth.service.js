const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../lib/prisma');
const { AppError } = require('../../lib/errors');
const { jwtSecret, jwtExpiresIn } = require('../../config');

async function login(email, senha) {
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  const senhaOk = usuario && usuario.ativo && (await bcrypt.compare(senha, usuario.senhaHash));
  // Mesma mensagem para e-mail ou senha errados, para não revelar quais e-mails existem.
  if (!senhaOk) {
    throw new AppError(401, 'CREDENCIAIS_INVALIDAS', 'E-mail ou senha incorretos.');
  }
  const token = jwt.sign({ perfil: usuario.perfil }, jwtSecret, {
    subject: String(usuario.id),
    expiresIn: jwtExpiresIn,
  });
  return { token, usuario: { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil } };
}

module.exports = { login };
