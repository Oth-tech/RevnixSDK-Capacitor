import type { CancelReason, Entitlement, PlacementResolution, RevnixPlugin } from './definitions';
import { DEFAULT_PAYWALL_THEME, renderRevnixPaywall } from './ui';
import type { RevnixPaywallHandle, RevnixPaywallPackage, RevnixPaywallTheme } from './ui';

export interface RevnixCustomerCenterOptions {
  /** The `Revnix` plugin, or anything with the same methods. */
  client: Pick<
    RevnixPlugin,
    | 'getEntitlements'
    | 'waitForEntitlements'
    | 'restore'
    | 'track'
    | 'cancelReasons'
    | 'showManageSubscriptions'
    | 'canReplaceWith'
    | 'resolvePlacement'
    | 'purchase'
    | 'logPaywallShown'
    | 'logPaywallClosed'
    | 'logPaywallEvent'
  >;
  /** Called when the screen is done. The host removes it, usually with `destroy()`. */
  onClose: () => void;
  /** The store-priced packages for an offer's resolution, as for `renderRevnixPaywall`. */
  packages: (resolution: PlacementResolution) => RevnixPaywallPackage[];
  /** Replaces `client.restore()`; resolves the number of purchases restored. */
  onRestore?: () => Promise<number>;
  locale?: string;
  theme?: Partial<RevnixPaywallTheme>;
}

type Screen = { kind: 'main' } | { kind: 'reasons'; reasons: CancelReason[] } | { kind: 'offer' } | { kind: 'saved' };

/**
 * Render the Customer Center into `container`: active entitlements, restore,
 * and the cancel flow with an optional offer. The container must have a height.
 */
export function renderRevnixCustomerCenter(
  container: HTMLElement,
  options: RevnixCustomerCenterOptions,
): { destroy(): void } {
  const { client, onClose } = options;
  const theme: RevnixPaywallTheme = { ...DEFAULT_PAYWALL_THEME, ...options.theme };
  const doc = container.ownerDocument;
  const root = doc.createElement('div');
  root.style.cssText =
    "position:relative;width:100%;height:100%;overflow-y:auto;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  root.style.background = theme.background;
  root.style.color = theme.textPrimary;
  container.appendChild(root);

  let screen: Screen = { kind: 'main' };
  let account: { active: Entitlement[]; cursor: number } | 'failed' | null = null;
  let notice: string | null = null;
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;
  let busy = false;
  let alive = true;
  let left = false;
  let picked = false;
  let starting = false;
  let purchasing = false;
  let offer: RevnixPaywallHandle | undefined;

  const track = (event: string) => {
    void client.track({ event }).catch(() => undefined);
  };

  const node = (tag: string, text: string, css: string, color = theme.textPrimary) => {
    const element = doc.createElement(tag);
    element.textContent = text;
    element.style.cssText = css;
    element.style.color = color;
    return element;
  };

  const button = (label: string, onPress: () => void) => {
    const element = node(
      'button',
      label,
      'min-height:44px;border:1px solid;border-radius:10px;padding:10px 16px;background:none;font:inherit;font-size:16px;font-weight:500;cursor:pointer',
    ) as HTMLButtonElement;
    element.type = 'button';
    element.style.borderColor = theme.border;
    element.disabled = busy;
    element.addEventListener('click', onPress);
    return element;
  };

  const title = (text: string) => node('h2', text, 'margin:0 0 8px;font-size:22px;font-weight:600');
  const body = (text: string, color = theme.textSecondary) => node('p', text, 'margin:0;font-size:15px', color);

  const mainContent = (): HTMLElement[] => {
    const rows: HTMLElement[] = [title('Your subscription')];
    if (account === 'failed') rows.push(body('Could not load your subscription. Try again later.'));
    else if (account && account.active.length === 0) rows.push(body('You have no active subscription.'));
    else if (account) {
      for (const entitlement of account.active) {
        rows.push(body(entitlement.entitlementId, theme.textPrimary));
        rows.push(
          body(
            entitlement.expiresAt ? `Active until ${new Date(entitlement.expiresAt).toLocaleDateString()}` : 'Active',
          ),
        );
      }
    }
    rows.push(button('Restore purchases', () => void restore()));
    const canCancel =
      account !== null &&
      account !== 'failed' &&
      account.active.some((e) => e.sources.some((s) => s.kind === 'subscription' && s.isActive));
    if (canCancel) rows.push(button('Cancel subscription', () => void startCancel()));
    if (notice) {
      const live = body(notice);
      live.setAttribute('aria-live', 'polite');
      rows.push(live);
    }
    return rows;
  };

  const render = () => {
    if (!alive || screen.kind === 'offer') return;
    const close = node(
      'button',
      '\u00d7',
      'position:absolute;top:8px;right:8px;width:44px;height:44px;border:none;background:none;font-size:24px;cursor:pointer',
    );
    close.setAttribute('aria-label', 'Close');
    close.addEventListener('click', onClose);
    const content = doc.createElement('div');
    content.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:52px 20px 20px';
    if (screen.kind === 'main') content.append(...mainContent());
    else if (screen.kind === 'reasons') {
      content.append(
        title('Why do you want to cancel?'),
        ...screen.reasons.map((reason) => button(reason.label, () => void pickReason(reason))),
        button('Back', () => {
          screen = { kind: 'main' };
          render();
        }),
      );
    } else content.append(title('Thanks for staying.'), button('Done', onClose));
    root.replaceChildren(close, content);
  };

  const setBusy = (next: boolean) => {
    busy = next;
    render();
  };

  const showNotice = (text: string | null) => {
    notice = text;
    clearTimeout(noticeTimer);
    if (text) noticeTimer = setTimeout(() => showNotice(null), 3000);
    render();
  };

  const showRead = (read: Promise<{ entitlements: Entitlement[]; cursor: number }>) =>
    read
      .then(
        (result) => ({ active: result.entitlements.filter((e) => e.isActive), cursor: result.cursor }),
        () => 'failed' as const,
      )
      .then((next) => {
        account = next;
        render();
      });

  const restore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const restored = await (options.onRestore ?? (() => client.restore().then((r) => r.restored)))();
      if (!alive) return;
      showNotice(restored > 0 ? 'Purchases restored.' : 'Nothing to restore.');
      if (restored > 0) {
        const cursor = account && account !== 'failed' ? account.cursor : 0;
        await showRead(client.waitForEntitlements({ seq: cursor + 1 }));
      }
    } catch {
      if (alive) showNotice('Could not restore purchases.');
    } finally {
      setBusy(false);
    }
  };

  const leave = (reason: CancelReason) => {
    if (left || !alive) return;
    left = true;
    track(`cancel_left_${reason.id}`);
    void client
      .showManageSubscriptions()
      .catch(() => undefined)
      .then(() => {
        if (alive) onClose();
      });
  };

  const startCancel = async () => {
    if (starting) return;
    starting = true;
    track('cancel_started');
    setBusy(true);
    const reasons = await client.cancelReasons().then(
      (r) => r.reasons,
      () => [],
    );
    if (!alive) return;
    busy = false;
    if (reasons.length > 0) {
      starting = false;
      screen = { kind: 'reasons', reasons };
      render();
      return;
    }
    await client.showManageSubscriptions().catch(() => undefined);
    if (alive) onClose();
  };

  const buy = async (reason: CancelReason, productId: string) => {
    if (purchasing) return;
    purchasing = true;
    offer?.update({ loading: true });
    try {
      const { result } = await client.purchase({ productId, replace: true });
      if (result) {
        track(`cancel_saved_${reason.id}`);
        offer?.destroy();
        offer = undefined;
        screen = { kind: 'saved' };
        render();
      }
    } catch (err) {
      if ((err as { code?: unknown } | null)?.code === 'replace_refused') leave(reason);
    } finally {
      purchasing = false;
      offer?.update({ loading: false });
    }
  };

  const pickReason = async (reason: CancelReason) => {
    if (picked) return;
    picked = true;
    setBusy(true);
    track(`cancel_reason_${reason.id}`);
    if (!reason.placementKey) return leave(reason);
    const resolution = await client.resolvePlacement({ placementKey: reason.placementKey }).catch(() => null);
    const paywall = resolution?.paywall;
    let packages: RevnixPaywallPackage[] = [];
    try {
      if (resolution && paywall) packages = options.packages(resolution);
    } catch {
      packages = [];
    }
    const allowed =
      resolution !== null &&
      packages.length > 0 &&
      (await client.canReplaceWith({ productIds: resolution.offering.packages.map((p) => p.productId) }).then(
        (r) => r.allowed,
        () => false,
      ));
    if (!alive) return;
    if (!resolution || !paywall || !allowed) return leave(reason);
    busy = false;
    screen = { kind: 'offer' };
    root.replaceChildren();
    offer = renderRevnixPaywall(root, {
      config: paywall.config,
      packages,
      client,
      placementKey: resolution.placementKey,
      paywallId: paywall.paywallId,
      locale: options.locale,
      theme: options.theme,
      onPurchase: (packageId) => {
        const productId = resolution.offering.packages.find((p) => p.packageId === packageId)?.productId;
        if (productId) void buy(reason, productId);
      },
      onClose: () => {
        if (!purchasing) leave(reason);
      },
    });
  };

  void showRead(client.getEntitlements());
  render();

  return {
    destroy() {
      if (!alive) return;
      alive = false;
      clearTimeout(noticeTimer);
      offer?.destroy();
      root.remove();
    },
  };
}
