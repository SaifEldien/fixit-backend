const request = require('supertest');
const { app } = require('../src/app');
const mongoose = require('mongoose');

describe('App Basic Tests', () => {
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/unknown-route');
    expect(res.statusCode).toEqual(404);
  });
});
