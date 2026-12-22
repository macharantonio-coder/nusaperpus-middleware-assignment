import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-for-automated-tests';
const { app } = await import('../src/app.js');
test('maintenance mode blocks requests with 503 and Retry-After but allows GET /health', async () => {
  const previous = process.env.MAINTENANCE;
  process.env.MAINTENANCE = 'true';
  try {
    const health = await request(app).get('/health');
    assert.equal(health.status, 200);
    const blocked = await request(app).get('/api/books');
    assert.equal(blocked.status, 503);
    assert.ok(blocked.headers['retry-after']);
  } finally { if (previous === undefined) delete process.env.MAINTENANCE; else process.env.MAINTENANCE = previous; }
});
