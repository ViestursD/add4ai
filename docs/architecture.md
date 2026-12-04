# Add4AI — architecture decisions

## First live release

One Cloudflare Worker serves a small static frontend and a versioned API. It runs statelessly. D1 stores account, tenant, workspace, connection metadata and conversations; R2 stores customer files only when file upload becomes part of the MVP.

The first release is intentionally not an agent platform builder. It proves account creation, workspace ownership, a secure model connection and chat with saved history.

## Data isolation options

### Shared D1 (MVP)

Every tenant-owned table includes tenant_id. All SQL access goes through server-side repository functions that require a resolved tenant context. The API derives tenant membership from the authenticated session; the browser cannot select an arbitrary tenant. Add cross-tenant read, write, update and deletion tests from the first migration.

### Database per paid tenant

Cloudflare D1 supports many small databases; Cloudflare documents per-user/per-tenant database layouts as a valid scaling pattern. A control-plane registry maps tenant ID to the assigned database resource. The provisioner creates the DB through Cloudflare's API, applies the schema migrations, verifies health and then activates the tenant.

A D1 database is a managed database accessed by a Worker binding/API. It is not a file mounted into a VM. One D1 database therefore does not imply one VM per customer.

The binding strategy needs special care: a D1 binding is normally declared in the Worker deployment configuration, and the number of bindings is finite (Cloudflare documents approximately 5,000 D1 bindings per Worker). At scale, do not assume the runtime can freely bind an unlimited number of arbitrary database IDs. Before standardizing on per-customer D1, compare:
- sharded/shared D1 with tenant_id enforcement;
- a bounded number of D1 shards selected by tenant placement;
- dedicated D1 for selected tenants with an explicit supported runtime access/provisioning design;
- external Postgres via Hyperdrive if relational needs or connection semantics justify it.

Do not create a dedicated D1 for every free/trial account. A paid dedicated database plan can be an upgrade once costs and the binding strategy are verified.

### Dedicated compute / virtual machine

Treat this as a separate enterprise plan. Cloudflare Containers can start on demand and scale to zero; they are not the same as D1 and do not have to be one VM per database. A container might host customer-specific services or controlled execution. It adds image lifecycle, runtime security, patching, networking, metering and support work. The initial Add4AI app and chat should stay on Workers.

## Initial security rules

- Tenant scope is obtained from the authenticated user and membership row.
- Query helpers require tenant scope; no unscoped user-facing data query.
- Provider API keys are encrypted at rest using a server-side key; browser receives only masked metadata.
- Model calls have timeout, max input/output and per-tenant request quotas.
- Tool execution is not enabled in the first release.
- Uploaded content and model responses are data, never trusted instructions.
