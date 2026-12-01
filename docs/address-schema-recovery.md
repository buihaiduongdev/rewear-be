# Address column upgrade

The user-address refactor renamed the application field from `addressLine1` to `addressLine`. Existing databases still contain the populated old column. Running schema synchronization directly against the new entity can attempt to add an empty NOT NULL column and prevent backend startup.

`RenameUserAddressLine1796000000000` renames the existing column instead of replacing its values. Runtime and CLI data sources share the registered migrations; TypeORM runs pending migrations before the existing synchronization step. Fresh and already-upgraded databases are no-ops. If both column names exist, migration stops rather than guessing which values to discard. The down migration reverses the rename.

Recovery verification on the local development database:
- A private database dump was created under ignored `.tmp` before recovery; it must not be committed.
- All 13 original street values matched the backup after recovery; no legacy second-address lines contained data. Three pickup records remained intact; pickup still uses its separate `addressLine1` contract.
- Backend categories/products returned HTTP 200 and the homepage rendered products again. No reseeding, database reset, warehouse registration or payment operation was performed.
- Four migration regressions and the complete 379-test unit suite passed; TypeScript, Oxlint and Nest build passed.

The frontend must submit the current user-address API's `addressLine` field, not the pickup address field or removed user-address properties.
