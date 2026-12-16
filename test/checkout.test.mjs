import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

const { RevnixWeb } = await import('../dist/esm/web.js');

function configuredWeb(respond) {
  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
  };
  const calls = [];
  globalThis.fetch = async (url, init) => {
    if (!String(url).endsWith('/v1/checkout')) return new Response('{}', { status: 200 });
    calls.push({ url: String(url), init });
    return respond();
  };
  return { web: new RevnixWeb(), calls };
}

const options = { productId: 'pro_monthly', successUrl: 'https://a.test/ok', cancelUrl: 'https://a.test/no' };

describe('checkout (Capacitor web)', () => {
  test('rejects before configure', async () => {
    await assert.rejects(() => new RevnixWeb().checkout(options), /configure/);
  });

  test('returns the url from POST /v1/checkout with the current customer', async () => {
    const { web, calls } = configuredWeb(
      () => new Response(JSON.stringify({ url: 'https://checkout.stripe.com/c/1' }), { status: 200 }),
    );
    await web.configure({ apiKey: 'rvx_pk_test', baseUrl: 'https://x.convex.site' });
    const { customerId } = await web.getCustomerId();
    assert.deepEqual(await web.checkout(options), { url: 'https://checkout.stripe.com/c/1' });
    assert.equal(calls.length, 1);
    assert.equal(calls[0].init.method, 'POST');
    assert.deepEqual(JSON.parse(calls[0].init.body), { customerId, ...options });
  });

  test('empty arguments are refused before any request', async () => {
    const { web, calls } = configuredWeb(() => new Response('{}', { status: 200 }));
    await web.configure({ apiKey: 'rvx_pk_test', baseUrl: 'https://x.convex.site' });
    for (const bad of [{ productId: '' }, { successUrl: '' }, { cancelUrl: '' }]) {
      await assert.rejects(() => web.checkout({ ...options, ...bad }));
    }
    assert.equal(calls.length, 0);
  });

  test('a 409 surfaces the server message', async () => {
    const { web } = configuredWeb(
      () => new Response(JSON.stringify({ error: 'This customer already has this plan.' }), { status: 409 }),
    );
    await web.configure({ apiKey: 'rvx_pk_test', baseUrl: 'https://x.convex.site' });
    await assert.rejects(() => web.checkout(options), /already has this plan/);
  });
});
