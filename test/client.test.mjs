import test from 'node:test';
import assert from 'node:assert/strict';
import { Z2ipClient, Z2ipError } from '../src/index.mjs';

test('sends key and JSON to the correct endpoint', async () => {
  const client = new Z2ipClient('test-key', { fetchImpl: async (url, options) => {
    assert.equal(url, 'https://z2ip.com/api/v1/resources/dynamic/ip-lists/add');
    assert.equal(options.headers['X-API-Key'], 'test-key');
    assert.deepEqual(JSON.parse(options.body), { list: 'whitelist', ips: ['203.0.113.10'] });
    return new Response(JSON.stringify({ succeeded: ['203.0.113.10'], failed: [] }));
  } });
  assert.deepEqual((await client.addIpRules({ list: 'whitelist', ips: ['203.0.113.10'] })).failed, []);
});
test('exposes HTTP errors', async () => {
  const client = new Z2ipClient('test-key', { fetchImpl: async () => new Response('unauthorized', { status: 401 }) });
  await assert.rejects(client.listIpRules(), e => e instanceof Z2ipError && e.status === 401);
});
