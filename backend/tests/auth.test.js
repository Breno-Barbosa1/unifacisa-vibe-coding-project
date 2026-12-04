// Requer banco no ar, migrações aplicadas e `npm run seed`.
const jwt = require('jsonwebtoken');
const { app, request, credenciais } = require('./helpers');

const login = (corpo) => request(app).post('/api/auth/login').send(corpo);

describe('Login (HU07, RF08)', () => {
  test('CT01 - credenciais válidas retornam token com o perfil', async () => {
    const res = await login(credenciais.DONO);
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.usuario.perfil).toBe('DONO');
    expect(res.body.usuario.senhaHash).toBeUndefined();
    expect(jwt.decode(res.body.token).perfil).toBe('DONO');
  });

  test('login do atendente retorna perfil ATENDENTE', async () => {
    const res = await login(credenciais.ATENDENTE);
    expect(res.status).toBe(200);
    expect(res.body.usuario.perfil).toBe('ATENDENTE');
  });

  test('CT02 - senha errada é negada', async () => {
    const res = await login({ email: credenciais.DONO.email, senha: 'senha-errada' });
    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe('CREDENCIAIS_INVALIDAS');
  });

  test('e-mail inexistente recebe a mesma resposta da senha errada', async () => {
    const res = await login({ email: 'ninguem@exemplo.com', senha: 'qualquer' });
    expect(res.status).toBe(401);
    expect(res.body.erro.codigo).toBe('CREDENCIAIS_INVALIDAS');
  });

  test('e-mail em formato inválido retorna 400', async () => {
    const res = await login({ email: 'nao-e-email', senha: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.erro.codigo).toBe('VALIDACAO');
  });

  test('corpo vazio retorna 400', async () => {
    const res = await login({});
    expect(res.status).toBe(400);
  });
});
