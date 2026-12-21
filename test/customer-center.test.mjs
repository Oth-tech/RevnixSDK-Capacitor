import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { describe, test } from 'node:test';
import { JSDOM } from 'jsdom';

const { renderRevnixCustomerCenter } = createRequire(import.meta.url)('../dist/plugin.cjs.js');
const { RevnixWeb } = await import('../dist/esm/web.js');

const ENTITLEMENTS = {
  customerId: 'c1',
  cursor: 3,
  entitlements: [
    {
      entitlementId: 'pro',
      isActive: true,
      expiresAt: Date.UTC(2027, 0, 15),
      sources: [{ kind: 'subscription', key: 'pro.monthly', isActive: true }],
    },
    { entitlementId: 'old', isActive: false, sources: [] },
  ],
};

const REASONS = [
  { id: 'too_expensive', label: 'It costs too much', placementKey: 'cancel_discount' },
  { id: 'other', label: 'Something else' },
];

const RESOLUTION = {
  status: 'ok',
  placementKey: 'cancel_discount',
  revision: 1,
  offering: { offeringId: 'o1', displayName: 'Discount', packages: [{ packageId: 'annual', productId: 'pro.annual' }] },
  paywall: {
    paywallId: 'pw1',
    name: 'Stay',
    config: { template: 'focus', headline: 'Stay with us', features: [], ctaLabel: 'Continue' },
  },
  experiment: null,
};

const PACKAGES = [{ packageId: 'annual', title: 'Annual', priceLabel: '$29.99/yr', productId: 'pro.annual' }];

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function mount(overrides = {}, extra = {}) {
  const window = new JSDOM('<!doctype html><body></body></html>').window;
  globalThis.HTMLElement = window.HTMLElement;
  const container = window.document.createElement('div');
  window.document.body.appendChild(container);
  const calls = { track: [], purchase: [], manage: 0, canReplace: [], wait: [], closed: 0 };
  const client = {
    getEntitlements: async () => ENTITLEMENTS,
    waitForEntitlements: async ({ seq }) => {
      calls.wait.push(seq);
      return ENTITLEMENTS;
    },
    restore: async () => ({ restored: 0 }),
    track: async ({ event }) => {
      calls.track.push(event);
    },
    cancelReasons: async () => ({ reasons: REASONS }),
    showManageSubscriptions: async () => {
      calls.manage += 1;
      return { opened: true };
    },
    canReplaceWith: async ({ productIds }) => {
      calls.canReplace.push(productIds);
      return { allowed: true };
    },
    resolvePlacement: async () => RESOLUTION,
    purchase: async (options) => {
      calls.purchase.push(options);
      return { result: { eventId: 'e1', seq: 9, duplicate: false, customerId: 'c1' } };
    },
    logPaywallShown: async () => ({ viewId: 'v1' }),
    logPaywallClosed: async () => {},
    logPaywallEvent: async () => {},
    ...overrides,
  };
  const handle = renderRevnixCustomerCenter(container, {
    client,
    packages: () => PACKAGES,
    onClose: () => {
      calls.closed += 1;
    },
    ...extra,
  });
  const button = (label) => [...container.querySelectorAll('button')].find((b) => b.textContent === label);
  return { container, calls, handle, button };
}

async function openOffer(view) {
  await flush();
  view.button('Cancel subscription').click();
  await flush();
  view.button('It costs too much').click();
  await flush();
}

describe('renderRevnixCustomerCenter', () => {
  test('lists active entitlements and opens the reasons', async () => {
    const view = mount();
    await flush();
    const text = view.container.textContent;
    assert.match(text, /Your subscription/);
    assert.ok([...view.container.querySelectorAll('p')].some((p) => p.textContent === 'pro'));
    assert.match(text, /Active until /);
    assert.doesNotMatch(text, /old/);
    assert.ok(view.button('Restore purchases'));
    view.button('Cancel subscription').click();
    await flush();
    assert.deepEqual(view.calls.track, ['cancel_started']);
    assert.match(view.container.textContent, /Why do you want to cancel\?/);
    assert.ok(view.button('It costs too much'));
    assert.ok(view.button('Something else'));
    view.button('Back').click();
    assert.match(view.container.textContent, /Your subscription/);
    view.handle.destroy();
  });

  test('no reasons opens the store page and closes', async () => {
    const view = mount({ cancelReasons: async () => ({ reasons: [] }) });
    await flush();
    view.button('Cancel subscription').click();
    await flush();
    assert.equal(view.calls.manage, 1);
    assert.equal(view.calls.closed, 1);
    view.handle.destroy();
  });

  test('a double tap starts one flow', async () => {
    const view = mount();
    await flush();
    const cancel = view.button('Cancel subscription');
    cancel.click();
    cancel.click();
    await flush();
    const reason = view.button('It costs too much');
    reason.click();
    reason.click();
    await flush();
    assert.deepEqual(view.calls.track, ['cancel_started', 'cancel_reason_too_expensive']);
    view.handle.destroy();
  });

  test('buying the offer saves the customer', async () => {
    const view = mount();
    await openOffer(view);
    assert.deepEqual(view.calls.canReplace, [['pro.annual']]);
    view.container.querySelector('.rvx-paywall-cta').click();
    await flush();
    assert.deepEqual(view.calls.purchase, [{ productId: 'pro.annual', replace: true }]);
    assert.deepEqual(view.calls.track, ['cancel_started', 'cancel_reason_too_expensive', 'cancel_saved_too_expensive']);
    assert.match(view.container.textContent, /Thanks for staying\./);
    view.button('Done').click();
    assert.equal(view.calls.closed, 1);
    assert.equal(view.calls.manage, 0);
    view.handle.destroy();
  });

  test('replace_refused goes to leave', async () => {
    const view = mount({
      purchase: async () => {
        throw Object.assign(new Error('two subscriptions'), { code: 'replace_refused' });
      },
    });
    await openOffer(view);
    view.container.querySelector('.rvx-paywall-cta').click();
    await flush();
    assert.equal(view.calls.track.at(-1), 'cancel_left_too_expensive');
    assert.equal(view.calls.manage, 1);
    assert.equal(view.calls.closed, 1);
    view.handle.destroy();
  });

  test('another purchase failure stays on the offer with no event', async () => {
    const view = mount({
      purchase: async () => {
        throw Object.assign(new Error('declined'), { code: 'store_error' });
      },
    });
    await openOffer(view);
    view.container.querySelector('.rvx-paywall-cta').click();
    await flush();
    assert.deepEqual(view.calls.track, ['cancel_started', 'cancel_reason_too_expensive']);
    assert.ok(view.container.querySelector('.rvx-paywall-cta'));
    assert.equal(view.calls.closed, 0);
    view.handle.destroy();
  });

  test('closing the offer leaves once, and not while a purchase runs', async () => {
    let finish;
    const view = mount({
      purchase: () =>
        new Promise((resolve) => {
          finish = () => resolve({ result: null });
        }),
    });
    await openOffer(view);
    view.container.querySelector('.rvx-paywall-cta').click();
    const close = view.container.querySelector('[aria-label="Close"]');
    close.click();
    await flush();
    assert.equal(view.calls.manage, 0);
    finish();
    await flush();
    const closeAgain = view.container.querySelector('[aria-label="Close"]');
    closeAgain.click();
    closeAgain.click();
    await flush();
    assert.deepEqual(view.calls.track, ['cancel_started', 'cancel_reason_too_expensive', 'cancel_left_too_expensive']);
    assert.equal(view.calls.manage, 1);
    assert.equal(view.calls.closed, 1);
    view.handle.destroy();
  });

  for (const [name, overrides, extra] of [
    ['a reason without a placement', null],
    ['no paywall', { resolvePlacement: async () => ({ ...RESOLUTION, paywall: undefined }) }],
    ['a refused offer', { canReplaceWith: async () => ({ allowed: false }) }],
    [
      'a failed resolve',
      {
        resolvePlacement: async () => {
          throw new Error('offline');
        },
      },
    ],
    [
      'the host packages() throwing',
      {},
      {
        packages: () => {
          throw new Error('bad prices');
        },
      },
    ],
  ]) {
    test(`${name} goes to leave`, async () => {
      const view = mount(overrides ?? {}, extra ?? {});
      await flush();
      view.button('Cancel subscription').click();
      await flush();
      view.button(overrides ? 'It costs too much' : 'Something else').click();
      await flush();
      const id = overrides ? 'too_expensive' : 'other';
      assert.deepEqual(view.calls.track, ['cancel_started', `cancel_reason_${id}`, `cancel_left_${id}`]);
      assert.equal(view.container.querySelector('.rvx-paywall-cta'), null);
      assert.equal(view.calls.manage, 1);
      assert.equal(view.calls.closed, 1);
      view.handle.destroy();
    });
  }

  test('no packages goes to leave', async () => {
    const view = mount({}, { packages: () => [] });
    await openOffer(view);
    assert.equal(view.calls.track.at(-1), 'cancel_left_too_expensive');
    assert.deepEqual(view.calls.canReplace, []);
    view.handle.destroy();
  });

  test('no cancel button without a subscription source', async () => {
    const lifetime = {
      ...ENTITLEMENTS,
      entitlements: [
        { entitlementId: 'pro', isActive: true, sources: [{ kind: 'lifetime', key: 'pro.lifetime', isActive: true }] },
      ],
    };
    const view = mount({ getEntitlements: async () => lifetime });
    await flush();
    assert.ok(view.button('Restore purchases'));
    assert.equal(view.button('Cancel subscription'), undefined);
    view.handle.destroy();
  });

  test('a failed entitlements read shows an error and no cancel', async () => {
    const view = mount({
      getEntitlements: async () => {
        throw new Error('offline');
      },
    });
    await flush();
    assert.match(view.container.textContent, /Could not load your subscription\. Try again later\./);
    assert.equal(view.button('Cancel subscription'), undefined);
    view.handle.destroy();
  });

  test('a double click on the offer button buys once', async () => {
    const view = mount();
    await openOffer(view);
    const cta = view.container.querySelector('.rvx-paywall-cta');
    cta.click();
    cta.click();
    await flush();
    assert.equal(view.calls.purchase.length, 1);
    view.handle.destroy();
  });

  test('replace_refused then a close click before it settles leaves once', async () => {
    let refuse;
    const view = mount({
      purchase: () =>
        new Promise((_, reject) => {
          refuse = () => reject(Object.assign(new Error('two subscriptions'), { code: 'replace_refused' }));
        }),
    });
    await openOffer(view);
    view.container.querySelector('.rvx-paywall-cta').click();
    view.container.querySelector('[aria-label="Close"]').click();
    refuse();
    await flush();
    const leaves = view.calls.track.filter((e) => e.startsWith('cancel_left_'));
    assert.deepEqual(leaves, ['cancel_left_too_expensive']);
    assert.equal(view.calls.manage, 1);
    assert.equal(view.calls.closed, 1);
    view.handle.destroy();
  });

  test('destroy during a pending cancelReasons renders and closes nothing', async () => {
    let release;
    const view = mount({
      cancelReasons: () =>
        new Promise((resolve) => {
          release = () => resolve({ reasons: REASONS });
        }),
    });
    await flush();
    view.button('Cancel subscription').click();
    view.handle.destroy();
    release();
    await flush();
    assert.equal(view.calls.closed, 0);
    assert.equal(view.container.childElementCount, 0);
  });

  test('restore with nothing to restore', async () => {
    const view = mount();
    await flush();
    view.button('Restore purchases').click();
    await flush();
    assert.match(view.container.textContent, /Nothing to restore\./);
    assert.deepEqual(view.calls.wait, []);
    view.handle.destroy();
  });

  test('restore that throws', async () => {
    const view = mount({
      restore: async () => {
        throw new Error('store down');
      },
    });
    await flush();
    view.button('Restore purchases').click();
    await flush();
    assert.match(view.container.textContent, /Could not restore purchases\./);
    view.handle.destroy();
  });

  test('restore waits for fresh entitlements', async () => {
    let restores = 0;
    const view = mount({
      restore: async () => {
        restores += 1;
        return { restored: 2 };
      },
    });
    await flush();
    const restore = view.button('Restore purchases');
    restore.click();
    restore.click();
    await flush();
    assert.equal(restores, 1);
    assert.deepEqual(view.calls.wait, [4]);
    assert.match(view.container.textContent, /Purchases restored\./);
    view.handle.destroy();
  });

  test('destroy removes the screen', async () => {
    const view = mount();
    await flush();
    view.handle.destroy();
    assert.equal(view.container.childElementCount, 0);
  });
});

describe('customer center bridge methods (Capacitor web)', () => {
  test('reject as mobile only', async () => {
    const web = new RevnixWeb();
    await assert.rejects(() => web.cancelReasons(), /mobile only/);
    await assert.rejects(() => web.showManageSubscriptions(), /mobile only/);
    await assert.rejects(() => web.canReplaceWith({ productIds: ['a'] }), /mobile only/);
  });
});
