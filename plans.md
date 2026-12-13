# Add4AI — product and architecture plan

Last updated: 2026-12-04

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
- Dedicated customer VMs or containers.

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
| Mac mini | Primary Git checkout, development, tests and local state |
| GitHub `ViestursD/add4ai` | Remote backup, collaboration and CI |
| Cloudflare Workers | Stateless app/API runtime |
| Cloudflare D1 | Managed relational data |
| Cloudflare R2 | Customer file/object storage |
| `dev.bisam.lv` | Internal project workflow and tester entry point |
| `add4ai.com` | Public product identity |
| `app.add4ai.com` | Customer application (future DNS/route) |
| `api.add4ai.com` | Public API (may initially share app Worker) |

No production DNS, Worker, D1, R2 or secrets are provisioned by this plan.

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

**Tier B — Paid standard**
- Automatic per-customer dedicated D1 database where supported and operationally justified.
- Provision database through an idempotent provisioning job, not a synchronous sign-up request.
- Maintain a central control-plane registry mapping tenant → database binding/resource identifier, region, schema version, plan, lifecycle and status.
- Apply versioned migrations to new databases before marking tenant ready.
- Use a bounded Worker binding strategy or a reviewed dynamic database access pattern; do not assume arbitrary D1 database IDs can be dynamically bound without checking current platform constraints.
- Separate tenant R2 prefixes or buckets based on current bucket limits and isolation requirements.

**Tier C — Enterprise dedicated**
- Dedicated database and storage namespace.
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
4. Allocate database/storage according to the plan.
5. Apply schema migrations and baseline configuration.
6. Verify health and tenant-isolation invariants.
7. Mark tenant active and issue access.
8. On upgrade, provision new resources and migrate data with a reversible cutover.
9. On cancellation, enter retention/suspension policy; do not immediately destroy customer data.
10. On deletion, perform auditable resource/data deletion and verify storage cleanup.

Provisioning must be retryable, observable and safe under duplicate webhook/job delivery.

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
- Parametrs jāvar konfigurēt katram pieprasījumam, ievērojot tenant plāna/lietotāja atļaujas un servera politiku. Ja tas nav norādīts, izmanto serverī konfigurētu noklusējuma līmeni.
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
4. Tenant/user/member foundation.
5. One provider and chat with BYOK.
6. Usage limits and admin controls.
7. Small invited tester group, feedback and stability.
8. First paid plan using the simplest safe billing path.
9. Dedicated D1 provisioning for paid tier if cost/limits validate the business case.
10. Additional providers, agents, integrations, RAG and enterprise deployment.

## 10. Decision log

- 2026-12-04: Add4AI is a standalone Add4 product, repo `ViestursD/add4ai`.
- 2026-12-04: Mac mini is the primary Git development machine; GitHub is remote backup/collaboration; Cloudflare is hosting/runtime.
- 2026-12-04: `dev.bisam.lv` is the internal project/tester entry point, not the Add4AI production account portal.
- 2026-12-04: MVP-first delivery; avoid building the complete platform before first live usage.
- 2026-12-04: Per-tenant data isolation is mandatory. Dedicated D1 is a possible paid tier; a dedicated VM per customer is not an MVP default and requires separate justification.
