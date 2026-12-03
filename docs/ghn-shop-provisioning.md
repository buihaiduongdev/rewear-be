# GHN pickup registration per marketplace shop

Rewear stores the seller's pickup address and connects it to GHN using the platform credentials. Sellers do not provide GHN tokens. When GHN registration succeeds, the returned shop ID is saved with the pickup address and used for quotes and shipments.

Before creating a GHN shop, Rewear looks for a matching name, phone, address, district and ward in the platform's GHN account. A match stops creation and requires manual review; it is not automatically linked. If the GHN list cannot be checked, registration stops. If creation times out, the seller can retry; Rewear checks the list again first.

Matching is not an idempotency guarantee: identical shops can exist, and a newly created shop may not immediately appear in the list. Concurrent requests can also both pass the check. A timeout or duplicate therefore may still require manual review in GHN.

The optional `GHN_SANDBOX_SHOP_ID` selects an existing active shop for the GHN registration header. If absent, Rewear finds an active shop under the platform token. GHN requires an existing active shop for registration.
