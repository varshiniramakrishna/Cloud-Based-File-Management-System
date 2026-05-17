const request = require('supertest');
const app = require('../src/server');

describe('Health Check', () => {
  it('GET /health returns 200', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});

describe('Auth Routes', () => {
  it('POST /api/auth/register returns 400 for missing fields', async () => {
    const res = await request(app).post('/api/auth/register').send({});
    expect(res.statusCode).toBe(400);
  });

  it('POST /api/auth/login returns 400 for invalid email', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'bad', password: '123' });
    expect(res.statusCode).toBe(400);
  });

  it('GET /api/auth/me returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });
});

describe('File Routes', () => {
  it('GET /api/files returns 401 without token', async () => {
    const res = await request(app).get('/api/files');
    expect(res.statusCode).toBe(401);
  });
});
