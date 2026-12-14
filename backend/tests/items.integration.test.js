/**
 * Full CRUD integration tests. They need a REAL MongoDB and WIPE the target database,
 * so they only run when MONGODB_URI_TEST is set (use a throwaway database, never production).
 *   MONGODB_URI_TEST=mongodb://127.0.0.1:27017/findit_test npm test
 */
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const Item = require('../models/Item');

const uri = process.env.MONGODB_URI_TEST;
const suite = uri ? describe : describe.skip;

const lostItem = {
  itemName: 'Blue Backpack',
  description: 'Navy backpack with a laptop sleeve and a keychain',
  category: 'Bags & Wallets',
  reportType: 'Lost',
  location: 'Central Library',
  date: '2026-12-01',
  contactName: 'Asha Kumar',
  contactEmail: 'Asha@Example.com',
};
const foundItem = {
  ...lostItem,
  itemName: 'Silver Keys',
  description: 'Three keys on a silver ring with a red tag',
  category: 'Keys',
  reportType: 'Found',
  location: 'Cafeteria',
};

suite('Items API with MongoDB', () => {
  beforeAll(async () => {
    await mongoose.connect(uri);
    await Item.deleteMany({});
    await Item.init(); // make sure the unique index exists
  });
  afterAll(async () => {
    await Item.deleteMany({});
    await mongoose.disconnect();
  });

  let lostId;
  let foundId;

  test('creates a lost item (201) and normalises the email', async () => {
    const res = await request(app).post('/api/items').send(lostItem);
    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('Open');
    expect(res.body.data.contactEmail).toBe('asha@example.com');
    lostId = res.body.data._id;
  });

  test('creates a found item (201)', async () => {
    const res = await request(app).post('/api/items').send(foundItem);
    expect(res.status).toBe(201);
    foundId = res.body.data._id;
  });

  test('rejects an identical duplicate report (409)', async () => {
    const res = await request(app).post('/api/items').send(lostItem);
    expect(res.status).toBe(409);
  });

  test('lists all items', async () => {
    const res = await request(app).get('/api/items');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
  });

  test('gets one item by id', async () => {
    const res = await request(app).get(`/api/items/${lostId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.itemName).toBe('Blue Backpack');
  });

  test('returns 404 for a valid id that does not exist', async () => {
    const res = await request(app).get(`/api/items/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });

  test('searches by name and description (case-insensitive, regex-safe)', async () => {
    expect((await request(app).get('/api/items?search=backpack')).body.count).toBe(1);
    expect((await request(app).get('/api/items?search=RED TAG')).body.count).toBe(1);
    expect((await request(app).get('/api/items?search=.*')).body.count).toBe(0);
  });

  test('filters by category, report type and status', async () => {
    expect((await request(app).get('/api/items?category=Keys')).body.count).toBe(1);
    expect((await request(app).get('/api/items?reportType=Lost')).body.count).toBe(1);
    expect((await request(app).get('/api/items?status=Recovered')).body.count).toBe(0);
  });

  test('updates an item and ignores non-editable fields', async () => {
    const res = await request(app)
      .put(`/api/items/${lostId}`)
      .send({ location: 'Main Gate', createdAt: '2000-01-01' });
    expect(res.status).toBe(200);
    expect(res.body.data.location).toBe('Main Gate');
    expect(res.body.data.createdAt).not.toMatch(/^2000/);
  });

  test('rejects an invalid update (400)', async () => {
    const res = await request(app).put(`/api/items/${lostId}`).send({ contactEmail: 'bad' });
    expect(res.status).toBe(400);
  });

  test('marks an item as recovered', async () => {
    const res = await request(app).put(`/api/items/${foundId}`).send({ status: 'Recovered' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('Recovered');
  });

  test('returns dashboard statistics', async () => {
    const res = await request(app).get('/api/items/stats');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ total: 2, lost: 1, found: 1, recovered: 1, open: 1 });
    expect(res.body.data.recent).toHaveLength(2);
  });

  test('deletes an item, then returns 404 on a second delete', async () => {
    expect((await request(app).delete(`/api/items/${lostId}`)).status).toBe(200);
    expect((await request(app).delete(`/api/items/${lostId}`)).status).toBe(404);
  });
});
