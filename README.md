# Add4AI

Build your own AI platform.

Add4AI is an independent product in the Add4 family. It lets each customer create their own AI workspace with agents, chats, model connections, knowledge and tools.

## Product scope

The initial live release is deliberately small:
- customer account and isolated organization/workspace;
- one AI chat workspace;
- one provider connection using customer-owned API key (BYOK);
- basic usage visibility and request limits;
- secure tenant isolation and account management.

Agents, multiple providers, MCP/tool marketplace, customer databases, advanced RAG, white-label, billing automation and dedicated compute are added iteratively after the first stable release.

## Repository

- Primary development machine: Mac mini.
- This repository is the source of truth for Add4AI application code and project documents.
- Cloudflare hosts runtime services and managed infrastructure.
- Internal team testing and project workflow are coordinated through `dev.bisam.lv`.
- Product domain: `add4ai.com`; application/API hostnames will be configured after the first deployable MVP is ready.

## Customer isolation model

The initial architecture uses a shared stateless application runtime with strict per-tenant data isolation. Each organization gets its own logical database/schema and object namespace. Paid plans can provision a dedicated D1 database and dedicated storage namespace automatically.

A database per customer does not automatically require a virtual machine per customer. D1 is a managed database and cannot be mounted inside a customer-specific VM like a local disk. Dedicated customer compute is a separate, higher-cost isolation tier.

The exact D1/R2 and compute provisioning design must be verified against current Cloudflare product capabilities, quotas and pricing before production resources are created.

## Development rules

- Keep `plans.md`, `UZDEVUMI.md` and `VESTURE.md` current.
- Read `AGENTS.md` before making substantial changes.
- No production deployments, DNS changes, remote database creation or secret changes without explicit approval.
- Never commit secrets, API keys, customer data or local environment files.
- Test tenant isolation, authorization and cross-tenant access denial before exposing the app to testers.
