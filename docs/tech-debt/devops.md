# DevOps Tech Debt

Items identified during code review but deferred. Convert to tickets once the PM system is live.

---

## Open

### TD-DEVOPS-001: Scheduled job orchestration (Airflow)

**Identified:** 2026-04-09

**Context:** Airflow is already running on the host machine for the native-sdk platform. `docs-app` currently has no scheduled jobs, but future needs may include:
- Periodic doc tree re-indexing / search cache warming
- Stale ticket / sprint cleanup jobs
- Digest / summary report generation

**Proposal:** When scheduled jobs are needed, evaluate using the existing Airflow instance (or a lightweight alternative like `node-cron` inside the backend) rather than adding a new orchestrator. Avoid adding a 4th container until job complexity justifies it.

**Deferred until:** A concrete scheduled job requirement arises.

**Priority:** Low

---

## Resolved

<!-- Move items here when addressed, with the PR or commit reference. -->
