const request = require('supertest');
const app = require('../src/app');

describe('Servidor base', () => {
  test('GET /api/saude responde ok', async () => {
    const res = await request(app).get('/api/saude');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('rota inexistente retorna 404 no formato padrão de erro', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body.erro.codigo).toBe('ROTA_NAO_ENCONTRADA');
  });
});
