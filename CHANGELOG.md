# Changelog

## Unreleased

## 2.3.12 (2026-12-24)

### Changed

- Native SDKs: RevnixSDK-iOS 2130345 → 7c6ce9f, RevnixSDK-Android 0c547f5 → 56f5699.
- Web: react-native-revnix ^2.3.11 → ^2.3.12.

## 2.3.11 (2026-12-22)

### Changed

- Native SDKs: RevnixSDK-iOS 3555755 → 2130345, RevnixSDK-Android ba61e69 → 0c547f5.
- Web: react-native-revnix ^2.3.10 → ^2.3.11.

## 2.3.10 (2026-12-21)

### Added

- Block paywalls can branch between intro screens. A `next` block with `goto` set to a screen number opens that screen, and `goto: "paywall"` opens the paywall. `back` returns to the screen the customer came from. Text, image and button blocks gain `goto`, and `renderBlockDoc` takes `screenHistory`.
- Customer Center: `renderRevnixCustomerCenter(container, options)` shows the customer's active entitlements, restore and the cancel flow with an optional offer from the cancel reasons set in the dashboard. New methods `cancelReasons()`, `showManageSubscriptions()` and `canReplaceWith({ productIds })`, and `purchase` takes `replace` on Android.
- `redeemWebPurchase({ linkOrCode })` gives a purchase made on a Revnix paywall link to the current customer. Pass the URL from `appUrlOpen`, or the bare `rvx_web_` code. It resolves `redeemed: false` when the URL carries no Revnix code and rejects when another customer already redeemed the code. Mobile only. Needs native SDKs that have it (the next RevnixSDK-iOS and RevnixSDK-Android release) and the `/v1/web-purchases/redeem` route on the server.

### Changed

- Native SDKs: RevnixSDK-iOS 4b0f0e0 → 3555755, RevnixSDK-Android 07614c0 → ba61e69.
- Web: react-native-revnix ^2.3.9 → ^2.3.10.

## 2.3.9 (2026-12-19)

### Changed

- Native SDKs: RevnixSDK-iOS 23c083f → d05b735, RevnixSDK-Android 115a65d → 6c02083.
- Web: react-native-revnix ^2.3.8 → ^2.3.9.

## 2.3.8 (2026-12-18)

### Changed

- Google Play Billing Library bumped from 8.3.0 to 9.1.0. On devices where the Play Store is blocked (for example OEM kids modes) Google now reports BILLING_UNAVAILABLE instead of ERROR.
- Native SDKs: RevnixSDK-iOS b3e24eb → 23c083f, RevnixSDK-Android 3b44e71 → 115a65d.
- Web: react-native-revnix ^2.3.7 → ^2.3.8.

## 2.3.7 (2026-12-16)

### Added

- `checkout({ productId, successUrl, cancelUrl })` returns the Stripe Checkout URL for a product and the current customer. Your app opens the URL. Selling digital goods through a web checkout inside an iOS or Android app is subject to App Store and Google Play rules.

### Changed

- Web: react-native-revnix ^2.3.6 → ^2.3.7, which adds `checkout`.
- Native SDKs: RevnixSDK-iOS 88e6fcd → b3e24eb, RevnixSDK-Android 4371113 → 3b44e71.

## 2.3.6 (2026-12-14)

### Changed

- Native SDKs: RevnixSDK-iOS 40a5a8d → 88e6fcd, RevnixSDK-Android e67e384 → 4371113.
- Web: react-native-revnix ^2.3.5 → ^2.3.6.

## 2.3.5 (2026-12-12)

### Changed

- Native SDKs: RevnixSDK-iOS fa26070 → 40a5a8d, RevnixSDK-Android 8386a59 → e67e384.
- Web: react-native-revnix ^2.3.4 → ^2.3.5.

## 2.3.4 (2026-12-10)

### Changed

- Native SDKs: RevnixSDK-iOS a377e29 → fa26070, RevnixSDK-Android d01246d → 8386a59.
- Web: react-native-revnix ^2.3.3 → ^2.3.4.

## 2.3.3 (2026-12-08)

### Changed

- Native SDKs: RevnixSDK-iOS de0495f → a377e29, RevnixSDK-Android 26a7446 → d01246d.
- Web: react-native-revnix ^2.3.2 → ^2.3.3.

## 2.3.2 (2026-12-08)

### Changed

- Native SDKs: RevnixSDK-iOS 2590b8f → de0495f, RevnixSDK-Android 26a7446 → 26a7446.
- Web: react-native-revnix ^2.3.1 → ^2.3.2.

## 2.3.1 (2026-12-04)

### Changed

- Native SDKs: RevnixSDK-iOS 63c7345 → 2590b8f, RevnixSDK-Android 7ebdee7 → 26a7446.
- Web: react-native-revnix ^2.3.0 → ^2.3.1.

## 2.3.0 (2026-12-04)

### Changed

- Native SDKs: RevnixSDK-iOS 5e9fca1 → 63c7345, RevnixSDK-Android d1919bc → 7ebdee7.
- Web: react-native-revnix ^2.0.2 → ^2.3.0.

## 2.0.2 (2026-12-01)

### Changed

- Native SDKs: RevnixSDK-iOS 3d082f3 → 5e9fca1, RevnixSDK-Android 93e80e0 → d1919bc.
- Web: react-native-revnix ^2.0.1 → ^2.0.2.

## 2.0.1 (2026-12-01)

### Changed

- Native SDKs: RevnixSDK-iOS d9dc4eb → 3d082f3, RevnixSDK-Android 7a26525 → 93e80e0.
- Web: react-native-revnix ^2.0.0 → ^2.0.1.

## 2.0.0 (2026-11-25)

### Changed

- Native SDKs: RevnixSDK-iOS 095c4f1 → d9dc4eb, RevnixSDK-Android 035ffb6 → 7a26525.
- Web: react-native-revnix ^1.11.0 → ^2.0.0.

## 1.11.0 (2026-10-29)

### Added

- `logPaywallShown({ productsShown })` and `renderRevnixPaywall` report the products on screen (`productId`, `priceLabel`, `amountMinor`, `currency`) with the paywall display. Omitted when empty. The native glue needs the iOS and Android SDK bumps that add the field.

### Changed

- Native SDKs: RevnixSDK-iOS 28dcb7c → 095c4f1, RevnixSDK-Android 42914f9 → 035ffb6.
- Web: react-native-revnix ^1.9.0 → ^1.11.0.

## 1.10.1 (2026-10-24)

### Changed

- Native SDKs: RevnixSDK-iOS 3acce2c → 2c65edf, RevnixSDK-Android 986f79d → f1b54dd.

## 1.10.0 (2026-10-23)

### Added

- `Revnix.identify({ userId })` returns `{ customerId }`: adopts the given customer id on the device with no network call, using the native 1.9.0 `identify`. Native only; on web it throws "Revnix.identify() is mobile only…". Trims the id; an empty id or one over 200 characters is ignored and the current id is returned. Your backend must still call `POST /v1/identify` with a secret key to merge the anonymous history.

### Changed

- The offline entitlement cache is not signed yet: the bundled native SDKs (1.9.0) do not verify the server's new entitlement signature. Verification arrives when the plugin next bumps its native iOS and Android SDKs.
- Native SDKs: RevnixSDK-iOS 46e92d7 → 3acce2c, RevnixSDK-Android 26255ae → 986f79d.

## 1.9.0 (2026-10-23)

### Added

- `collectAdvertisingId` option on `configure` (default false, Android only): reports the Google Advertising ID as `gps_adid`. Needs `com.google.android.gms:play-services-ads-identifier` and the `AD_ID` permission in the app. With limit ad tracking on, no id is sent and a previously sent id is cleared; without the dependency no id is sent and the `diagnostic` listener (`addListener('diagnostic', …)`) reports it.

### Changed

- Web: react-native-revnix ^1.8.0 → ^1.9.0. `handleDeepLink` now reports only scheme, host, path and known attribution query params; other query params, the fragment and credentials are dropped before upload.
- Native SDKs: RevnixSDK-iOS 4e83602 → 46e92d7, RevnixSDK-Android 8e29fcd → 26255ae.

## 1.8.1 (2026-10-17)

### Changed

- Native SDKs: RevnixSDK-iOS 56a5ac8 → 4e83602, RevnixSDK-Android 8e29fcd → 8e29fcd.

## 1.8.0 (2026-10-14)

### Added

- Paywall onboarding screens: a block doc's `screens` render in order before the paywall, with `next` / `back` actions and progress dots, in one display.

### Changed

- Native SDKs: RevnixSDK-iOS d2bac3a → 56a5ac8, RevnixSDK-Android 8077d6e → 8e29fcd.
- Web: react-native-revnix ^1.7.0 → ^1.8.0.

## 1.7.0 (2026-10-13)

### Added

- Paywall blocks: `timer` (countdown to a date or from when the paywall opens), `video` (muted looping clip with a poster), `toggle` (free-trial switch that flips the selected package) and the card `carousel` layout (swipeable pages with dots and optional auto-advance).
- `deviceIntegrity` configure option: attach Apple App Attest / Google Play Integrity evidence to install reports.

### Changed

- Native SDKs: RevnixSDK-iOS ef5d1a9 → d2bac3a, RevnixSDK-Android 1b6799a → 8077d6e.
- Web: react-native-revnix ^1.6.0 → ^1.7.0.

## 1.6.0 (2026-10-12)

### Added

- `flushEvents()` and `preload({ placementKeys })`.

### Changed

- Events are now batched and persisted, and placements resolve cache-first, via the 1.6.0 native SDKs.
- Native SDKs: RevnixSDK-iOS d1979df → ef5d1a9, RevnixSDK-Android 0c952db → 1b6799a.
- Web: react-native-revnix ^1.5.0 → ^1.6.0.

## 1.5.0 (2026-10-08)

### Changed

- Native SDKs: RevnixSDK-iOS b5e0fc9 → 08c0165, RevnixSDK-Android b79a791 → ebb1856.
- Web: react-native-revnix ^1.4.2 → ^1.5.0.

## 1.4.2 (2026-10-08)

### Changed

- Web: depends on `react-native-revnix` (the renamed `revnix-react`).
- Web: react-native-revnix ^1.4.0 → ^1.4.2.

## 1.4.1 (2026-10-07)

### Changed

- Native SDKs: RevnixSDK-iOS dbd541a → 5cf4eab, RevnixSDK-Android de624a1 → f7a127b.

## 1.4.0 (2026-10-06)

### Added

- `setLocale(tag?)` and `linkLabels(locale)` exports; the links block's
  Restore, Terms and Privacy labels are localized (43 languages).

### Changed

- Native SDKs: RevnixSDK-iOS 07df4ff → dbd541a, RevnixSDK-Android 690f109 → de624a1.
- Web: revnix-react ^1.3.0 → ^1.4.0.

## 1.3.0 (2026-10-02)

### Added

- **iOS privacy manifest.** The plugin now bundles revnix-swift's
  `PrivacyInfo.xcprivacy` (CocoaPods `RevnixCapacitor_Privacy` bundle; SwiftPM
  through the Revnix package). (TP8)

- **App Tracking Transparency.** `requestTrackingAuthorization()` shows
  Apple's ATT prompt and resolves `{ status }` (0–3, -1 on Android and web);
  the answer and, when authorized, the IDFA are stored on the customer.
  `configure({ attWaitTimeoutMs })` holds the first install report until the
  prompt is answered. (TP3)

- **Custom events.** `track({ event, properties?, eventId? })` reports a
  custom in-app event to the ledger as `custom.<event>`. Fire-and-forget,
  like `logAdRevenue`. Not for purchases. (MS8)

- **Attribution import.** `setAttribution({ provider, network, ... })` hands
  the SDK an attribution verdict your MMP (Adjust, AppsFlyer, …) already
  reached, from that MMP's own callback. Fire-and-forget. (PT11)

- **Uninstall measurement.** `setPushToken({ token })` registers the device
  push token; Revnix sends a daily silent probe and records
  `app.uninstalled` when APNs/FCM report it dead. No-op on web. (MS1)

### Changed

- Native SDKs: RevnixSDK-iOS 0bf5a10 → 07df4ff, RevnixSDK-Android a4a9424 → 690f109.
- Web: revnix-react ^1.2.4 → ^1.3.0.

## 1.2.4 (2026-09-26)

### Added

- **Install attribution.** `getAttribution()` reads back the install-
  attribution verdict (`referrer`/`click`/`impression`/`organic`, link and
  UTM fields) the native SDK holds for this customer; the `attribution`
  listener delivers it as soon as the native SDK sees a verdict after
  cold-start install registration, and again whenever it changes.
  The native SDK fetches the verdict on its own once after the install is
  first reported; `getAttribution()` costs one GET per call. Always `null`
  on web. (AT11)

- **Ad revenue.** `logAdRevenue({ revenue, currency, ... })` reports an
  impression-level ad payout from your mediation SDK's paid-event callback
  (AdMob paid event, AppLovin MAX ad revenue paid). Fire-and-forget. (PT8)

- Android: `configure()` now reads the Play Install Referrer itself, once per
  install (adds `com.android.installreferrer:installreferrer:2.2`);
  `handleInstallReferrer` is only needed for referrers read another way. (AT7)

### Changed

- Depends on revnix-react ^1.2.4.

## 1.2.3 (2026-09-22)

### Changed

- Native SDKs: RevnixSDK-iOS 7e861d6 → 09c6ca6, RevnixSDK-Android 893b3db → 91eeb99.
- Web: revnix-react ^1.1.2 → ^1.2.3.

## 1.2.2 (2026-09-19)

### Added

- **Deferred deep links.** The `deferredDeepLink` listener event fires at
  most once per install with the link a customer clicked before installing —
  `exact` on Android (from `handleInstallReferrer`), `probabilistic` on iOS
  (matched by the server on install). `handleInstallReferrer({ referrer })`
  hands the raw Play Install Referrer string to the native Android SDK; a
  no-op on iOS and web. (REV-299)
- **`resolveDeepLink`.** Unwrap a link an email service provider wrapped in
  its own click-tracking domain back to the app deep link it redirects to.
  Never rejects; a link that cannot be resolved comes back unchanged. (REV-299)
- **`getLastDeepLink`.** Read back the most recent deep link the native SDK
  recorded: a link passed to `handleDeepLink`, or a delivered deferred deep
  link, whichever came last. Dashboard preview links are never recorded.
  `null` before any link, and always `null` on web for now.

## 1.1.2 (2026-09-14)

### Added

- **On-device QR paywall preview.** `PREVIEW_PLACEMENT_KEY` (`revnix_preview`)
  and `PlacementResolution.preview` identify a paywall opened from the
  dashboard's QR preview via `handleDeepLink`; `renderRevnixPaywall` disables
  purchases and view/close analytics for that placement. The native side of
  this (recognising the deep link, fetching the preview, suppressing its own
  analytics) ships in this release with the native pin move below.

### Changed

- Native SDKs: RevnixSDK-iOS f7d57f5 → 213cf2f, RevnixSDK-Android d194a9c → 3d9799e.
- Web: revnix-react ^1.1.1 → ^1.1.2.

## 1.1.1 (2026-09-12)

### Added

- **Device attribute contract.** Every `resolvePlacement` now carries the
  device facts — platform, OS version, app version, locale, currency,
  storefront, model, install date, SDK version, sandbox, first open — as
  `X-Revnix-Device`, so targeting rules and audiences can use them from the
  first launch and the dashboard shows them on the customer as `device.*`
  attributes. The native SDKs detect them; the web build detects what a
  browser exposes. `configure({ device: { … } })` overrides individual keys.
  Requires the revnix-react release that carries the contract, and the
  native submodules moved to it. (REV-268)

### Changed

- Native SDKs: RevnixSDK-iOS ca7b282 → f7d57f5, RevnixSDK-Android 5761f2c → d194a9c.

## 1.1.0 (2026-09-05)

### Added

- **`logPaywallEvent` — the six paywall interactions** (`selected`,
  `purchase_started`, `purchase_abandoned`, `purchase_failed`, `restore`,
  `error`), i.e. what the customer did BETWEEN the display and the close. The
  paywall view sends all but the purchase outcome, which only your app can see.
  All six are pure history: over-reporting skews a report, it never grants or
  revokes access. Pass the `viewId` `logPaywallShown` resolved with, so the
  whole life of one impression threads together.
- **The selected plan is drawn from the design.** Every block carries
  `selectedStyle` and `visibility`, so a plan card can change its fill, border
  and text when its package is the selected one, and a block can be drawn only
  while selected (a filled radio dot) or only while not.
- **iOS starts the StoreKit 2 observer in `configure`.** Renewals, Ask to
  Buy approvals, refunds, and purchases made on another device now reach
  Revnix on Capacitor iOS, as they already did on Flutter and Android. The
  observer registers each transaction with its JWS and finishes it once the
  claim is recorded or durably queued; a purchase you also register from JS
  simply returns `duplicate: true`. A second `configure` retires the
  previous observer (Android now retires its Play Billing connector the same
  way).
- `renderRevnixPaywall(container, options)` (REV-226) — framework-free DOM
  paywall renderer, ported 1:1 from revnix-react's `RevnixPaywall` (all nine
  template layouts, dark/light modes, anchor-price currency guard, one
  `paywall.viewed` report per render-mount via the plugin). Returns a handle
  with `update(partialOptions)` / `destroy()`. Designed (block) paywalls,
  backgrounds, plan selection, close, and gradient fills followed in the same
  renderer.

### Changed

- The native SDKs are git submodules (`ios/Revnix` → RevnixSDK-iOS,
  `android/revnix-kotlin` → RevnixSDK-Android) instead of vendored copies,
  which had already drifted from upstream. Clone with
  `--recurse-submodules`. Both bridges now forward the placement's `paywall`
  and `experiment` as the raw wire values (upstream `paywallJSON` /
  `paywallJson`), so a designed paywall from a newer dashboard reaches JS
  untouched.
- **iOS deployment target is 16.0** (was 15.0), revnix-swift's floor.
- Native SDKs: RevnixSDK-iOS 3a2cab2 → 9b43d10, RevnixSDK-Android be5b5c2 → d5ad877.
- Web: revnix-react ^0.12.0 → ^1.1.0.

## 0.2.0

A/B experiments (REV-219) — parity with revnix-swift 0.2.0 and
revnix-kotlin 0.2.0.

- `resolvePlacement` now sends the current customer id
  (`?customer=…`, URL-encoded) so a running experiment on the placement can
  assign a sticky variant; servers without experiments ignore the parameter
- `PlacementResolution.experiment` — the assignment as
  `{ key, variantId }`, or `null` when no running experiment covers the
  placement (older servers omit the field; every bridge normalizes to null).
  The served offering/paywall are already the variant's — attribution
  metadata only, nothing to branch on
- Vendored native cores bumped to the 0.2.0 sources; web appends the
  parameter itself (revnix-react gained its own experiment support in 0.14.0)
- `setAttributes({ attributes })` (REV-033) — the write half of audience
  targeting: sets string/number attributes on the current customer, `null`
  deletes a key. Rejects rather than firing and forgetting, since the next
  `resolvePlacement` may depend on it. `email`/`username` are reserved
  (secret key only) and a server-set attribute cannot be changed from a
  device; both reject the whole batch

## 0.1.0

Initial release — client-contract parity with revnix-swift 0.1.0,
revnix-kotlin 0.1.0, revnix_flutter 0.1.0, and com.revnix.sdk (Unity) 0.1.0.

- `configure` + launch chores (retry-queue drain, install beacon)
- Entitlements: `getEntitlements` (network-first, offline cache with `stale`,
  soft TTL, coalescing, clock-rollback defense), `getCachedEntitlements`,
  fail-closed `isEntitled`, read-your-writes `waitForEntitlements`
- Purchases: `registerPurchase` (StoreKit 2 JWS proof path on iOS,
  purchase-token claims on Android) with durable retry queue
  (`retryPendingPurchases`, `pendingPurchaseCount`); Play Billing
  acknowledgement ordering lives in the native connector
- Placements: `resolvePlacement` with offline fallback; `logPaywallShown`,
  `registerInstall` beacons
- `diagnostic` listener for swallowed background failures
- Typed rejection taxonomy: `code` + `data.isRetryable` on every failure
- Web implementation delegates to `revnix-react` (no policy reimplementation)
