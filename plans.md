# Add4AI — product and architecture plan

Last updated: 2026-12-17

## 1. Product direction

Add4AI is a standalone SaaS product in the Add4 family. A customer creates their own AI workspace, connects an AI provider, and works with their own data. The product grows in small, validated releases.

**Positioning:** Build your own AI platform.

Add4AI should not begin as an attempt to deliver every idea at once. The first release should prove that customers can create an account, connect a model, chat safely with it, and keep their own data isolated.

## 2. First live MVP

### Required
1. Public product page with clear value proposition and sign-up/login.
2. Organization/workspace creation.
3. Secure user sessions and organization membership.
4. One model provider adapter (start with OpenAI-compatible API) and BYOK provider key.
5. One chat workspace with conversation history.
6. Basic system prompt/workspace instructions.
7. Basic usage counters, rate limits and cost visibility.
8. Owner controls: members, provider key status, delete workspace/account.
9. Operational health, logs without prompt/secret leakage, backup/export plan.
10. Internal tester route and separate test data.

### Explicitly later
- Multiple AI providers (Anthropic, Google, local models).
- Agent builder and visual workflows.
- MCP marketplace and arbitrary third-party tool execution.
- Customer SQL database builder and full database hosting.
- Advanced RAG/embeddings/vector search.
- White-label/custom domains.
- Team billing portal, invoices, reseller model and BYO payment provider.
- Full self-hosted Control Plane deployment.

The Docker Node execution plane is an architectural capability planned alongside the hosted SaaS. Its first supported target is Linux; broad arbitrary-code execution and customer-specific compute products remain outside the initial chat MVP until isolation, resource limits and cost controls are validated.

## 3. Add4 family integration

Add4AI belongs to the Add4 family with Add4Video, Add4Live and Add4Mail.

Initial MVP:
- Cross-link Add4 products in navigation/footer.
- Keep Add4AI account/session storage separate until a central Add4 Identity contract exists.
- Do not copy another product's user/subscription tables.
- Add future SSO through a documented identity issuer and audience-scoped tokens.
- Add future common billing through a product-independent entitlement API.
- AI provider spend remains separately metered per Add4AI organization.

A shared visual brand is not the same as shared authentication. Implement SSO only after issuer, audience, session revocation, account linking and tenant membership are clearly specified.

## 4. Environments and source control

| Layer | Responsibility |
|---|---|
| Cloudflare | Add4AI hosted platform, control plane, application/API runtime and managed infrastructure |
| Cloudflare Workers | Stateless application/API runtime and provisioning/control-plane endpoints |
| Cloudflare D1 | Central account, installation, project, provider-connection metadata, plans/tasks, resource registry, audit and usage records; project databases according to placement policy |
| Cloudflare R2 | Central platform artifacts, project files, backups/exports and customer object storage according to placement policy |
| GitHub and other source providers | Optional external source-code providers selected per installation/project; not required for Add4AI to run |
| Mac mini / Mac | Optional development clients and source locations; not Add4AI hosting/control plane |
| Docker Node | Optional execution node registered with the Cloudflare control plane |
| `dev.bisam.lv` | Internal project workflow and tester entry point |
| `add4ai.com` | Public product identity |
| `app.add4ai.com` | Customer application (future DNS/route) |
| `api.add4ai.com` | Public API (may initially share app Worker) |
| `dev.bisam.lv` | Internal project workflow and tester entry point |
| `add4ai.com` | Public product identity |
| `app.add4ai.com` | Customer application (future DNS/route) |
| `api.add4ai.com` | Public API (may initially share app Worker) |

Cloudflare is the default and canonical hosting/platform environment for the Add4AI service itself. GitHub is not a mandatory hosting dependency: it is one optional source provider for importing, tracking or synchronizing a customer's project code. No production DNS, Worker, D1, R2 or secrets are provisioned by this plan.

## 5. Tenant database and compute provisioning

### Principle

Do not start by launching a virtual machine for every paid user. A dedicated VM for each customer increases baseline cost, patching, monitoring, backups, networking and incident-response load even when the customer is inactive.

Start with:
- shared stateless Worker/API runtime;
- strict server-side tenant authorization;
- per-tenant data partitioning;
- shared managed storage with tenant-specific prefixes and access controls;
- separate usage metering.

### Data isolation tiers

**Tier A — Free/trial and early MVP**
- Shared D1 database.
- Every tenant-owned row includes `tenant_id`.
- Enforce tenant scope in server-side repository/query functions.
- Composite indexes include tenant scope where appropriate.
- R2 object keys use generated tenant-scoped prefixes; clients never choose arbitrary object keys.
- Automated cross-tenant access tests.

**Tier B — Paid standard / customer-selected placement**
- The customer chooses shared account DB or dedicated project DB; dedicated DB is not silently provisioned for every paid customer.
- A project may instead use a supported customer-managed DB.
- Provisioning runs through an idempotent background job, not a synchronous sign-up request.
- Maintain a central control-plane registry mapping tenant/project → database binding/resource identifier, region, schema version, plan, lifecycle and status.
- Apply versioned migrations to new databases before marking a project ready.
- Use a bounded Worker binding strategy or a reviewed dynamic database access pattern; do not assume arbitrary D1 database IDs can be dynamically bound without checking current platform constraints.
- Storage placement is selected independently from DB placement.

**Tier C — Enterprise / customer-managed**
- Dedicated database and storage namespace, or customer-managed database/storage.
- Optional dedicated runtime/compute only where a customer's security, performance or contractual requirement justifies it.
- Customer-specific keys, network policies, backups, retention and monitoring.
- Dedicated VM/container is a separately priced service, not an automatic consequence of creating a D1 database.

### Important Cloudflare distinction

D1 is a Cloudflare-managed serverless SQL database; it is not a file-backed SQL database mounted inside a VM. A customer-specific D1 therefore does not need its own VM.

If the product later needs customer-controlled database engines (e.g. PostgreSQL), stateful services or arbitrary code execution, evaluate Cloudflare Containers or external compute as a separate architecture. Current Cloudflare documentation, quotas and pricing must be checked before implementation. Never promise one VM per customer until the real resource/cost model is established.

### Provisioning lifecycle

1. Signup creates a pending tenant record in the control plane.
2. Validate email and plan eligibility.
3. Create resource-provisioning job with idempotency key.
4. Allocate database/storage according to the plan and the customer's account/project selection.
5. Apply schema migrations and baseline configuration.
6. Verify health and tenant/project-isolation invariants.
7. Mark tenant/project active and issue access.
8. On placement change, provision destination and migrate data with a reversible cutover.
9. On cancellation, enter retention/suspension policy; do not immediately destroy customer data.
10. On deletion, perform auditable resource/data deletion and verify storage cleanup.

Provisioning must be retryable, observable and safe under duplicate webhook/job delivery.

## 5.1 Customer-controlled project data placement

### Account and project model

A customer signs in to one Add4AI account and can create any number of projects within the limits of the selected plan. The customer does not need a separate Add4AI account for each project.

The control plane always keeps a central account/tenant registry. It stores identity, organizations, memberships, project metadata, permissions, subscriptions, resource assignments, usage, provisioning jobs and audit records. It does not have to store every project's application data.

The customer can select the data placement policy at account level and override it for each project:

1. **Shared account database** — multiple projects use the same tenant database, with every project-owned record scoped by both `tenant_id` and `project_id`. This is the economical default for small projects.
2. **Dedicated project database** — a project receives its own database and schema/migration lifecycle. Other projects cannot query it through normal application paths.
3. **Customer-managed database** — the customer connects a database in their own infrastructure or cloud account. Add4AI stores only the connection reference and encrypted credentials/secret reference, never exposes credentials to the browser, and uses the configured DatabaseAdapter.
4. **Hybrid account** — a customer may use a shared database for some projects and dedicated/customer-managed databases for others.

The same placement choice applies independently to object storage:
- Shared storage namespace with generated tenant/project-scoped prefixes.
- Dedicated bucket or storage account where supported and justified.
- Customer-managed S3-compatible storage, Cloudflare R2, Bunny Storage or another supported provider.

The account-level central registry maps each tenant and project to its database adapter, storage adapter, provider/resource identifiers, region, environment, schema version, plan, lifecycle status and provisioning state. Resource identifiers and credentials must remain server-side.

### User experience

During account setup, offer a simple default:
- **Managed by Add4AI** — Add4AI operates the database and storage; usage is measured and billed by Add4AI.
- **Use my own infrastructure** — customer supplies/connects their supported database and storage; provider bills the customer directly.
- **Choose per project** — enable a mixed setup and select placement when creating or editing each project.

For each project, show the selected provider, region, isolation level, estimated monthly cost, actual usage and who receives the infrastructure invoice. Changing placement later must use a controlled migration workflow: provision destination, copy and verify data, perform reversible cutover, then retire source only after explicit confirmation and retention checks.

### Provisioning from a fresh installation

The same architecture must support both a customer using the hosted Add4AI web account and a customer installing Add4AI on their own computer/server.

The installer/onboarding flow should:
1. Create or authenticate the customer's Add4AI account.
2. Create an installation identity and register a Docker Node using a short-lived, single-use enrollment code.
3. Let the customer choose hosted Cloud + local Docker Node or fully self-hosted deployment.
4. Create the account and initial project registry records.
5. Provision shared or dedicated project DB/storage according to the account/project choices and plan.
6. Apply versioned migrations, validate permissions and storage access, and run tenant/project isolation checks.
7. Mark each project ready only after provisioning and health checks pass.

A single Add4AI account can have multiple installations and multiple projects. Installation/station names and node names are display labels; immutable IDs identify the actual account, installation, node, tenant and project.

## 5.2 Infrastructure provider costs and Add4AI billing model

### Billing principle

Separate the Add4AI software/platform fee from the underlying infrastructure cost.

**Customer uses their own infrastructure**
- The customer pays Cloudflare, Bunny.net, their cloud provider or hosting provider directly.
- Add4AI charges its platform subscription/license and any separately priced Add4AI features/support.
- Add4AI does not add a markup to infrastructure invoices it does not pay.
- The customer is responsible for provider account limits, payment method and provider-side availability.

**Customer uses Add4AI-managed infrastructure**
- Add4AI pays the infrastructure provider.
- Add4AI bills the customer for the selected Add4AI plan plus metered infrastructure usage and a clearly disclosed management/service component.
- Meter storage, database reads/writes, requests, bandwidth/egress, compute/runtime, backups and other billable resources separately where provider metrics allow.
- Include plan quotas/allowances, alerts, spending limits and optional hard limits to prevent unexpected bills.
- Show estimated cost before enabling a resource and actual usage in the account billing view.
- Do not advertise unlimited storage, traffic or execution unless the underlying plan truly supports it.

**Mixed model**
A customer may use their own database but Add4AI-managed object storage, or the reverse. Billing must be calculated independently for each resource and provider.

### Public provider price references (USD, checked 2026-12-17)

These are provider list prices, not Add4AI retail prices. They are cost inputs for estimates and must be refreshed from official pricing pages before launch and periodically thereafter.

| Provider/service | Published unit price | Billing notes |
|---|---:|---|
| Cloudflare D1 — paid plan | First 25 billion rows read/month included, then $0.001 per million rows | First 50 million rows written/month included, then $1.00 per million; first 5 GB storage included, then $0.75/GB-month. Paid plan includes 100,000 databases; additional DBs $0.10/month each. |
| Cloudflare R2 Standard | $0.015/GB-month at the current rate | First 10 GB-month, 1M Class A and 10M Class B operations/month included; then $4.50/million Class A and $0.36/million Class B. Internet egress is free. |
| Cloudflare R2 Standard — new subscriptions from 2027-01-01 | $0.0185/GB-month | Announced rate change; existing pay-as-you-go accounts move to this rate from 2027-03-15. Other listed operation rates and free egress remain unchanged. |
| Bunny Storage Standard HDD | $0.01/GB per region for up to two regions; +$0.005/GB for each additional region | $1 monthly minimum; traffic from Storage to Bunny CDN and API egress are free; CDN delivery is billed separately. |
| Bunny Storage Edge SSD | $0.02/GB per region | $1 monthly minimum; CDN delivery is billed separately. |
| Bunny CDN Standard network — Europe/North America | $0.01/GB delivered | Other regions have different rates; use the actual delivery geography in estimates. |
| Bunny CDN Standard network — South America | $0.045/GB delivered | Region-specific rate. |
| Bunny CDN Standard network — Asia/Oceania | $0.03/GB delivered | Region-specific rate. |
| Bunny CDN Standard network — Middle East/Africa | $0.06/GB delivered | Region-specific rate. |

Official price references:
- Cloudflare D1: https://developers.cloudflare.com/d1/platform/pricing/
- Cloudflare R2: https://developers.cloudflare.com/r2/pricing/
- Cloudflare R2 2027 price change: https://developers.cloudflare.com/changelog/post/2026-12-08-r2-pricing-update/
- Bunny Storage: https://bunny.net/pricing/storage/
- Bunny CDN: https://bunny.net/pricing/cdn/

Prices above exclude taxes, currency conversion, provider plan fees where applicable, Worker/compute charges, backups or services not explicitly listed, AI model/provider charges, and Add4AI's own platform/service fee. Actual costs depend on query patterns, row counts, object sizes, replication regions, request volume, delivery geography and retention. The billing engine must calculate from measured usage and current provider tariffs rather than treating these examples as fixed customer prices.

### Add4AI price calculation

For Add4AI-managed infrastructure, the invoice model should be:

`Add4AI plan fee + measured provider cost + disclosed management/service fee + optional paid features`

For customer-managed infrastructure:

`Add4AI plan fee + optional paid Add4AI features/support`

The customer pays the infrastructure provider directly. Do not charge the same infrastructure consumption twice.

Before setting public plan prices, model representative usage profiles (small, medium and high-volume), include provider free allowances only where contractually applicable, calculate margin and define fair-use limits. The exact Add4AI subscription prices and management margin remain a separate commercial decision; do not invent them from provider list prices.

## 5.3 Database and storage adapter requirements

- Implement a stable `DatabaseAdapter` contract and provider implementations independently of business logic.
- Implement a stable `StorageAdapter` contract and provider implementations independently of business logic.
- Initial hosted options: Cloudflare D1 and R2; evaluate Bunny Storage for object/file workloads and CDN delivery.
- Customer-managed options should include PostgreSQL and S3-compatible storage, with Cloudflare R2 and Bunny Storage supported where credentials and API compatibility permit.
- Keep provider-specific resource IDs, endpoint URLs, regions and secret references in the server-side resource registry.
- Enforce tenant and project authorization before adapter calls; an adapter is not an authorization boundary.
- Provide migrations, health checks, quota/usage collection, backups/export and deletion verification for each supported provider.
- Avoid assuming that a D1 database can be dynamically bound by arbitrary ID at runtime; validate current Cloudflare platform constraints and use a bounded binding strategy or supported access pattern.

## 5.4 Installer and Docker Node

The installer is a provisioning client, not a second independent product database. It registers an installation and node with the Add4AI control plane, then receives only the configuration and scoped credentials required for that installation and its authorized projects.

Initial installation targets:
- Linux server (Ubuntu/Debian) as the first supported Docker Node target.
- macOS and Windows support can follow after the Linux installation and upgrade path is stable.
- Full self-hosted installation is a separate deployment profile that installs the control plane and required services in customer infrastructure.

The Docker Node should include a node agent, job runner, isolated project workspaces, health/heartbeat reporting, resource limits and secure artifact exchange. Project runtimes must be isolated from one another and must not inherit unrestricted access to the host or other projects' secrets/data.


## 5.5 Installation source selection and source-provider adapters

Creating a new Add4AI installation or project must include an explicit source-selection step. The customer chooses where the initial project code/configuration comes from; the choice is per installation/project and must not be hard-coded to GitHub.

Initial source categories to support through a common `SourceProvider` adapter contract:
1. **GitHub** — connect an account/repository and select a branch, tag or commit.
2. **Other Git providers** — architecture must allow additional adapters such as GitLab and Bitbucket; enable each provider only after its authentication, permissions and API behavior are implemented and tested.
3. **Direct upload / archive** — upload a project bundle from the user's computer or another authorized client.
4. **Existing Add4AI/Cloudflare project storage** — select a previously imported project snapshot or source archive already stored in the customer's authorized Cloudflare R2 namespace.
5. **Local or Docker Node source** — allow a registered, authorized installation/node to provide a project directory or snapshot through a scoped upload/job flow; do not expose arbitrary host filesystem paths to the control plane.

The installation flow records provider type, provider connection reference, repository/project identity, selected ref (branch/tag/commit where relevant), immutable source snapshot ID, import time and content manifest. Credentials/tokens are stored encrypted or as secret references server-side and are never returned to the browser or written into project manifests/logs.

Important boundaries:
- Add4AI's platform/control plane, account registry, project registry and managed services remain hosted on Cloudflare regardless of which source provider the customer selects.
- GitHub (or another Git provider) is an optional code source/version-control integration, not the Add4AI hosting provider and not a requirement for installation.
- Do not depend on GitHub Actions or provider-specific automatic CI/CD. The earlier GitHub + Cloudflare automatic deployment approach was abandoned due to platform limits. Source import/version inspection and deployment are separate operations.
- The customer may select a source when creating an installation and later attach/change the source through an explicit, audited operation. Changing source must create a new snapshot; it must not overwrite the previous snapshot or silently replace a running installation.
- Before deployment, show the selected source/ref/snapshot and require an explicit deployment action. Keep production deployment behind the existing approval gate.
- The source-provider adapter must support future providers without changing core installation/provisioning business logic.

## 5.6 Cloudflare-first platform and central project records

The hosted Add4AI control plane is Cloudflare-first: Workers provide the service/API, D1 stores canonical platform records, and R2 stores files, immutable source snapshots and artifacts. Docker Nodes are execution agents registered to the Cloudflare control plane; they are not a second control plane or independent source of truth.

Product plans, task records, installation definitions, source selections, provisioning jobs, snapshot metadata and audit history must be addressable through the central platform registry in D1, with large/binary artifacts and exportable snapshots in R2. GitHub documentation remains a versioned engineering mirror/source for code and human-readable docs; it does not replace the live central D1/R2 project registry. ChatGPT and Add4AI web UI must use the same authorized central APIs and records.

## 6. Core entities (initial logical model)

- `tenants`: organization/customer account, plan, lifecycle status.
- `users`: Add4AI identity records (or external identity subject once SSO is introduced).
- `tenant_members`: tenant/user membership and role.
- `workspaces`: tenant-owned workspaces.
- `provider_connections`: provider, encrypted secret reference, status and metadata.
- `conversations`, `messages`: chat history scoped by tenant/workspace.
- `usage_events`: token/cost/request accounting, idempotency key.
- `provisioning_jobs`: resource provisioning lifecycle.
- `tenant_resources`: resource registry for D1/R2/compute.
- `audit_events`: security and administrative events.

The first schema should be smaller where possible. Do not create tables for future modules until required.

## 7. API and runtime boundaries

- Version API paths under `/api/v1`.
- Keep Worker stateless; durable state lives in managed data services.
- Separate auth, tenant resolution, business logic, provider adapters and storage adapters.
- Provider adapters normalize request, streaming response, model identifier and usage data.
- Enforce request limits, timeouts, retries and provider allowlists.
- Never expose provider credentials or internal resource IDs to the browser.
- Tool/MCP actions are out of MVP; later require per-connection scopes, approval and audit logs.

### Model reasoning controls

- API jāparedz atsevišķs, validēts domāšanas intensitātes parametrs `reasoning.effort`, ko attiecīgais OpenAI adapteris nodod OpenAI Responses API pieprasījumam.
- Parametru nedrīkst aizstāt ar brīvi padodamu klienta OpenAI payload. Serveris validē vērtību pret konkrētā izvēlētā modeļa dokumentācijā atbalstītajiem līmeņiem; neatbalstītas vērtības tiek noraidītas ar skaidru API kļūdu.
- Parametru jāvar konfigurēt katram pieprasījumam, ievērojot tenant plāna/lietotāja atļaujas un servera politiku. Ja tas nav norādīts, izmanto serverī konfigurētu noklusējuma līmeni.
- Modelis un domāšanas līmenis ir atsevišķi iestatījumi: modeļa identifikatoru pārvalda provider adaptera allowlist/politika, bet `reasoning.effort` nosaka tikai spriešanas intensitāti. Ne visi modeļi atbalsta vienādus līmeņus; vērtības nedrīkst pieņemt kā universālas.
- Saglabāt pieprasījuma metadatos faktiski izmantoto modeli un `reasoning.effort`, kā arī pieejamos tokenu/izmaksu lietojuma rādītājus; neglabāt API atslēgas vai nevajadzīgu sensitīvu prompt saturu.
- Pievienot testus noklusējuma vērtībai, katra atbalstītā līmeņa nodošanai, neatbalstītai vērtībai, nepareizam datu tipam un modeļiem ar atšķirīgu `reasoning.effort` atbalstu.

## 8. Testing and release gates

- Unit tests for auth, tenant resolution, model adapter and usage accounting.
- Integration tests using local D1/R2 or explicit mocks only.
- Cross-tenant negative tests for every tenant-scoped resource.
- Provider-key secrecy tests.
- Rate-limit and duplicate usage-event tests.
- Provisioning idempotency, retry and partial-failure tests.
- Wrangler dry-run/bundle validation before any deploy.
- Separate tester environment; never use production data for internal testing.
- Production deploy only from a reviewed commit and explicit approval.

## 9. Delivery sequence

1. Repository bootstrap and local Mac mini development.
2. Minimal Worker + frontend shell + health endpoint + tests.
3. Add4AI test environment and internal testers through the existing Dev project workflow.
4. Tenant/user/member foundation and central account/project resource registry.
5. DatabaseAdapter and StorageAdapter contracts with Cloudflare D1/R2 implementations.
6. Shared account DB with strict tenant_id + project_id isolation.
7. Project-level placement selection: shared DB, dedicated DB or customer-managed DB; independent storage selection.
8. Idempotent provisioning jobs, migrations, health checks and reversible data-placement migration.
9. One provider and chat with BYOK.
10. Usage metering, provider-cost calculation, spending limits and admin controls.
11. Installer and Linux Docker Node enrollment; then project-scoped job execution.
12. Small invited tester group, feedback and stability.
13. First paid plans distinguishing customer-managed infrastructure from Add4AI-managed infrastructure.
14. Dedicated D1 provisioning and Bunny/S3-compatible storage options where cost/limits validate the business case.
15. Additional providers, agents, integrations, RAG and full self-hosted deployment.

## 10. Decision log

- 2026-12-04: Add4AI is a standalone Add4 product, repo `ViestursD/add4ai`.
- 2026-12-04: Mac mini is the primary Git development machine; GitHub is remote backup/collaboration; Cloudflare is hosting/runtime.
- 2026-12-04: `dev.bisam.lv` is the internal project/tester entry point, not the Add4AI production account portal.
- 2026-12-04: MVP-first delivery; avoid building the complete platform before first live usage.
- 2026-12-04: Per-tenant data isolation is mandatory. Dedicated D1 is a possible paid tier; a dedicated VM per customer is not an MVP default and requires separate justification.
- 2026-12-17: One Add4AI account can contain multiple projects; customers choose shared account DB, dedicated DB per project, or customer-managed DB at account level with per-project overrides. Storage placement is selected independently.
- 2026-12-17: Add4AI pricing must distinguish customer-managed infrastructure (customer pays provider directly) from Add4AI-managed infrastructure (plan fee plus metered provider cost and disclosed service fee). No public Add4AI price or markup is fixed by this decision.
- 2026-12-17: Installer/Docker Node enrollment and full self-hosted deployment are included in the architecture; Linux is the first planned Node target.

## 11. Current implementation status and next work

### Confirmed completed
- The Add4AI product repository and initial plan are present.
- The architecture decision for a hosted SaaS Control Plane with Docker execution Nodes has been recorded in the project register.
- The customer-selectable account/project DB and independent storage placement model has been recorded.
- Provider-cost versus Add4AI platform-fee separation has been documented; public Add4AI retail prices remain undecided.
- The central BISAM project register contains the Add4AI decision and planned task records. These are project-management records, not proof that the corresponding product features are implemented.

### Not yet verified as implemented
- Current Add4AI Worker routes, application schema, authentication and UI.
- DatabaseAdapter and StorageAdapter code/contracts.
- Per-project placement registry and provisioning workflow.
- Docker Node agent, enrollment, isolation and job lifecycle.
- Usage metering and billing calculations.

### Next execution steps (read-only audit first)
1. Inspect the current Add4AI repository tree and identify the actual Worker entry point, frontend, migrations, tests and deployment configuration.
2. Inspect the Add4AI staging Worker and staging D1 bindings/configuration without changing them.
3. Map existing code and schema against the MVP and the approved Control Plane / Execution Plane architecture.
4. Identify reusable BISAM Dev Runner components, documenting gaps and avoiding a parallel runner implementation.
5. Produce a file-by-file implementation plan with dependency order and test gates.
6. Only then implement the smallest local vertical slice; no remote D1/R2 writes, Worker deploy, DNS changes or Docker service changes without separate explicit approval.

## 12. Decision log — 2026-12-17

- 2026-12-17: Add4AI architecture is a hosted SaaS Control Plane with Docker-based Execution Nodes; the first release must preserve the option to move project DB and storage to customer-managed infrastructure through adapters.
- 2026-12-17: DB placement is selectable per account with per-project overrides: shared account DB, dedicated project DB, customer-managed DB or a hybrid mix. Storage placement is an independent choice.
- 2026-12-17: Infrastructure billing is resource-specific. If the customer owns the provider account, they pay the provider directly and Add4AI charges only its platform/features; if Add4AI owns the infrastructure, it charges measured provider cost plus a disclosed service component.
- 2026-12-17: The next development action is a read-only audit of the actual Add4AI repository and staging configuration before any implementation or infrastructure changes.
- 2026-12-17: Add4AI itself is a Cloudflare-hosted platform/control plane (Workers + central D1 + R2). Mac/Mac mini are optional development/source clients, not the platform host.
- 2026-12-17: New installation/project creation must let the customer select a source provider. GitHub is optional; the SourceProvider adapter architecture must allow GitLab, Bitbucket, direct archive upload, existing Cloudflare R2 snapshots and authorized local/Docker Node source ingestion.
- 2026-12-17: GitHub Actions / automatic GitHub-to-Cloudflare deployment is not part of the design. Importing/inspecting source and explicitly deploying are separate workflows.
- 2026-12-17: Central D1/R2 project registry is the live source for platform plans/tasks, installations, source selections, snapshots and audit records; GitHub stores versioned code and documentation, not the live operational registry.
