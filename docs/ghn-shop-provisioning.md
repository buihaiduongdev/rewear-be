# GHN pickup registration per marketplace shop

Rewear uses platform GHN credentials server-side. Each seller configures a pickup address and explicitly connects GHN through the existing pickup endpoint. The backend registers that address with GHN and stores the returned ID on that shop's pickup location. Buyers do not configure GHN and sellers do not supply API tokens.

The optional GHN_SANDBOX_SHOP_ID is a platform registration/bootstrap header, not a shared seller warehouse. When absent, the backend discovers an active shop through the platform token for that header. GHN requires an existing active shop to register another one; an account with no active shop still needs its initial setup in GHN.

Implementation and checks:

- [x] Token-only catalogue/list reads; null terminal shop pages are supported.
- [x] Token-only automatic registration header discovery; configured IDs remain supported.
- [x] Registration preflight happens before marking a pickup CREATING; configuration/list failures do not create an UNKNOWN attempt.
- [x] Booking/quote uses the connected seller pickup ID without requiring a global ID.
- [x] Existing locking, UNKNOWN reconciliation and no-blind-retry behavior remain intact.

Verification uses mocked provider responses. No live shop or shipment is created during automated tests.

Verification: 63 unit suites / 360 tests pass; TypeScript noEmit, Oxlint and Nest build pass. Live provider registration is not yet verified. Existing UNKNOWN pickups require reconciliation and are never reset automatically.

Publication verification (2026-11-29): current tree including canonical follow routes passes 64 unit suites / 361 tests, 20 payment node tests, TypeScript, Oxlint and Nest build. This GHN PR is stacked on BE #88. The user subsequently connected The Vintage Edit through the pickup UI; Second Story still requires reconciliation of its existing UNKNOWN attempt. No additional live warehouse or shipment was created for publication. Carrier booking and delivery callbacks have not been newly exercised end-to-end in this verification.

Main integration verification (2026-11-30): pickup registration now lives in the shipment module. The latest main architecture and canonical follow routes are preserved. All 65 unit suites / 370 tests, 20 payment node tests, TypeScript noEmit, Oxlint, Nest build and formatting of the affected TypeScript files pass. The moved pickup regression suite was verified red against the main service without registration preflight, then green with the integrated implementation. No live provider or database actions were run.
