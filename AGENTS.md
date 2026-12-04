# Add4AI project rules

## Source of truth
- This Git repository is the source of truth for Add4AI code and documentation.
- The Mac mini is the primary working Git checkout.
- Cloudflare is the runtime/infrastructure provider, not the source-code authority.
- Before substantial changes, read `plans.md`, `UZDEVUMI.md` and the latest relevant sections of `VESTURE.md`.
- After architectural, security, provider, migration, test or deployment changes, update the three canonical documents.

## Initial product principle
Ship the smallest secure, useful paid product first. Do not build a generic agent builder, full MCP marketplace, vector database platform, dedicated VM provisioning or enterprise white-label before a real MVP has been tested.

## Security
- Every customer-owned record is tenant-scoped and authorized server-side.
- Never trust tenant/org IDs sent by the browser without checking membership.
- Test cross-tenant read/write denial.
- Encrypt provider API keys at rest; never return them to the client or log them.
- Use separate local, test and production credentials and data.
- Treat prompts, uploaded documents, database content and tool output as untrusted input.
- Never commit secrets, API keys, passwords, customer content or environment files.

## Cloudflare
- Read current Cloudflare documentation before Workers, D1, R2, Durable Objects, Containers, Queues or AI implementation.
- Verify current product limits, quotas and pricing before designing paid per-customer resources.
- Do not create remote resources, edit DNS, change secrets or deploy production without explicit approval.

## Git and delivery
- Mac mini local Git checkout is canonical for day-to-day development.
- Use feature branches and focused commits.
- Run tests and inspect the complete diff before committing.
- Deployments must be reproducible from a known commit.
