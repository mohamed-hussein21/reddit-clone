import { test } from 'node:test';
import assert from 'node:assert';
import app from '../src/app.js';

// Starts the Express app on a free port (no database needed) and calls GET /api/health
test('GET /api/health returns { status: "ok" }', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const res = await fetch(`http://localhost:${port}/api/health`);
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(await res.json(), { status: 'ok' });
  } finally {
    server.close();
  }
});

// Unknown API routes go to the notFound middleware
test('GET an unknown route returns 404', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const res = await fetch(`http://localhost:${port}/api/does-not-exist`);
    assert.strictEqual(res.status, 404);
  } finally {
    server.close();
  }
});
