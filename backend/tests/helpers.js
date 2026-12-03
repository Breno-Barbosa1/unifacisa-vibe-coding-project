require('dotenv').config();
const request = require('supertest');
const app = require('../src/app');

const credenciais = {
  DONO: { email: 'dono@estoquefacil.com', senha: process.env.SEED_DONO_SENHA },
  ATENDENTE: { email: 'atendente@estoquefacil.com', senha: process.env.SEED_ATENDENTE_SENHA },
};

// Faz login com um dos usuários do seed e devolve o token JWT.
async function tokenDe(perfil) {
  const res = await request(app).post('/api/auth/login').send(credenciais[perfil]);
  if (res.status !== 200) {
    throw new Error(`Login de teste falhou (${perfil}). Rode "npm run seed" e confira o .env.`);
  }
  return res.body.token;
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, request, tokenDe, auth, credenciais };
