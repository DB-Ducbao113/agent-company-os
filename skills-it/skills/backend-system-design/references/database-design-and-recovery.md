# Database design and operations

## Choose stores from data and read/write paths

| Decision | How to decide |
| --- | --- |
| Authoritative storage | Use a store supporting required invariants. Relationships, permissions, state history, and transactions may suit a relational DB in the chosen stack. Images/video/GLB usually belong in object storage, with metadata, owner, version, and internal access keys in the DB. Name authoritative stores for metadata and bytes. |
| Read-serving copies | Caches, search indexes, read replicas, and warehouses serve queries/reporting. Define synchronization lag, rebuilds, data versions, and authorization. After writes or revocation, read sufficiently fresh sources under the contract. |
| Schema and lifecycle | Define IDs, tenant/owner, relationships, timestamps, states, versions, and retention/deletion. Enforce durable invariants with constraints. Match tenant scope in relationships where IDs alone do not preserve authorization. Explain deletion across DB, replicas, caches, objects, and backup lifecycle. |
| Indexes and queries | Inventory hot queries by filters, joins, ordering, and frequency. Tenant lists may use `created_at, id` with a tie-breaker. Choose indexes from real paths and inspect plans/write costs. `EXPLAIN ANALYZE` executes statements; choose an appropriate environment. |

## Permissions, pools, and schema changes

- Separate application, migration, job, operations, and reporting roles by actual read/write needs. Use RLS as additional row isolation where supported. Test with the actual app role and both read and write conditions. Table owners, superusers, and `BYPASSRLS` roles have different semantics. For pooled connections, bind authenticated tenant context to transactions and verify isolation across reused connections.
- Measure effective connections and pool wait. Budget `maximum app replicas * pool per replica`, plus workers, migrations, and operations reserve. Align timeouts with latency budgets. Investigate long queries, locks, and connection-holding transactions before enlarging pools.
- For real migrations, assess table locks, backfill time, legacy data, and mixed app versions. At scale, use bounded-load batches with progress and rerun support. For major transitions use expand-migrate-contract and verify queries/constraints before removing the old schema. See [rollout](operating-and-verification.md).

## Replication and recovery

1. Set RPO from acceptable data loss and RTO from recovery time. Separate DB and object-storage requirements because metadata and bytes must match at recovery. Define backup schedules, retention, access, encryption, and failure monitoring accordingly.
2. Define whether standbys serve reads or failover, synchronous/asynchronous replication, and app behavior under lag. On failover ensure one valid write primary, fencing/exclusion of the old primary, reconnection, and understood write-loss risk. Replicas support availability; backups support recovery to selected points/versions.
3. For PostgreSQL PITR, verify base backups, complete archived WAL chains, and decryption access. Restore into isolation. Measure actual duration, run app-role sample queries, verify asset-object relationships and appropriate checksums/counts, and record achievable recovery points. Rehearse the real configuration before relying on production RPO/RTO.

Sources: [PostgreSQL indexes](https://www.postgresql.org/docs/current/indexes.html), [RLS](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), [replication](https://www.postgresql.org/docs/current/warm-standby.html), and [PITR](https://www.postgresql.org/docs/current/continuous-archiving.html).
