import assert from 'node:assert/strict';
import { test } from 'node:test';

const { RevnixWeb } = await import('../dist/esm/web.js');

test('redeemWebPurchase is mobile only on the web', async () => {
  await assert.rejects(
    () => new RevnixWeb().redeemWebPurchase({ linkOrCode: 'rvx_web_1' }),
    /mobile only/,
  );
});
