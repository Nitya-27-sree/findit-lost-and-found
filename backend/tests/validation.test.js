/**
 * Tests that need NO database: they exercise routing, ID checks and validation,
 * all of which fail fast before MongoDB is contacted.
 */
const request = require('supertest');
const app = require('../app');

const validPayload = {
  itemName: 'Blue Backpack',
  description: 'Navy backpack with a laptop sleeve and a keychain',
  category: 'Bags & Wallets',
  reportType: 'Lost',
  location: 'Central Library, 2nd floor',
  date: '2026-12-01',
  contactName: 'Asha Kumar',
  contactEmail: 'asha@example.com',
};

describe('API without a database', () => {
  test('GET /api/health returns 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test.each([
    ['GET', 'get'], ['PUT', 'put'], ['DELETE', 'delete'],
  ])('%s with an invalid id returns 400', async (_label, method) => {
    const res = await request(app)[method]('/api/items/not-a-valid-id').send({});
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/invalid item id/i);
  });

  test('POST with an empty body returns 400 and lists every required field', async () => {
    const res = await request(app).post('/api/items').send({});
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(
      expect.arrayContaining([
        'itemName', 'description', 'category', 'reportType',
        'location', 'date', 'contactName', 'contactEmail',
      ])
    );
  });

  test('POST with an invalid email returns 400', async () => {
    const res = await request(app).post('/api/items').send({ ...validPayload, contactEmail: 'nope' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('contactEmail');
  });

  test('POST with an invalid category returns 400', async () => {
    const res = await request(app).post('/api/items').send({ ...validPayload, category: 'Spaceships' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('category');
  });

  test('POST with a future date returns 400', async () => {
    const res = await request(app).post('/api/items').send({ ...validPayload, date: '2999-01-01' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('date');
  });

  test('POST with a non-http image URL returns 400', async () => {
    const res = await request(app).post('/api/items').send({ ...validPayload, imageUrl: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('imageUrl');
  });

  test('POST with malformed JSON returns 400', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Content-Type', 'application/json')
      .send('{"itemName": ');
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/malformed json/i);
  });
});

describe('CORS', () => {
  test('allows a listed origin', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  test('rejects an unlisted origin with 403', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(res.status).toBe(403);
    expect(res.body.stack).toBeUndefined();
  });
});
