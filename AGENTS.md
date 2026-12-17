# Add4AI project rules

## Source of truth
- This Git repository is the source of truth for Add4AI code and documentation.
- Cloudflare is the hosted Add4AI platform and control-plane environment: Workers for runtime/API, central D1 for operational records and R2 for files/snapshots/artifacts.
- Mac and Mac mini are optional development machines and possible local source providers; they are not the Add4AI platform host or central control plane.
- GitHub is an optional source/version-control provider, not a mandatory installation source or hosting dependency. The source-provider architecture must allow other providers and direct archive/local snapshot ingestion.
- Do not use GitHub Actions or automatic GitHub-to-Cloudflare deployment as the delivery mechanism; source import/version inspection and explicitly approved deployment are separate operations.
- Keep live platform plans/tasks, installation and snapshot metadata in the central D1/R2 registry; GitHub keeps versioned source code and engineering documentation.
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
