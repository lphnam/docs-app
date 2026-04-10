# docs-app — Project Status

> **Last updated:** 2026-04-10  
> **QC by:** Claude (QC assistant)  
> **Source of truth:** `docs/plans/2026-04-07-docs-app.md` (backend) · `docs/superpowers/plans/2026-04-08-frontend.md` (frontend)  
> **Bugs tracker:** `docs/qc/bugs.csv`

---

## Summary

| Domain | Done | In Progress | Not Started | Blocked |
|--------|------|-------------|-------------|---------|
| Backend | 9 / 9 | 0 | 0 | 0 |
| Frontend | 11 / 11 | 0 | 0 | 0 |
| DevOps | 7 / 7 | 0 | 0 | 0 |
| **Bugs open** | | | | **0** |

---

## Backend

> Plan: `docs/plans/2026-04-07-docs-app.md`  
> Code: `backend/src/`

| Task | Description | Status | Notes |
|------|-------------|--------|-------|
| Task 1 | NestJS + Fastify scaffold | ✅ DONE | |
| Task 2 | Docker + PostgreSQL | ✅ DONE | DB port is 5433 on host (not 5432) |
| Task 3 | TypeORM entities + DB config | ✅ DONE | All 9 tables synced |
| Task 4 | Auth — JWT login + /me | ✅ DONE | Unit + e2e tests passing. See BUG-BE-01 |
| Task 5 | Docs — file tree + content API | ✅ DONE | |
| Task 6 | Doc comments backend | ✅ DONE | |
| Task 7 | Tickets backend (CRUD + comments + activity) | ✅ DONE | |
| Task 8 | Epics, sprints, labels backend | ✅ DONE | |
| Task 9 | Seed script | ✅ DONE | |

---

## Frontend

> Plan: `docs/superpowers/plans/2026-04-08-frontend.md`  
> Code: `frontend/src/`

| Task | Description | Status | Notes |
|------|-------------|--------|-------|
| Task 1 | Vite + React + Tailwind + shadcn scaffold | ✅ DONE | |
| Task 2 | TypeScript types + axios API client | ✅ DONE | |
| Task 3 | useAuth + LoginPage + ProtectedRoute | ✅ DONE | BUG-AUTH-01: logout no redirect |
| Task 4 | AppShell + routing + ThemeToggle | ✅ DONE | |
| Task 5 | useDocs + DocTree | ✅ DONE | |
| Task 6 | DocViewer + CodeBlock (react-markdown + Shiki) | ✅ DONE | |
| Task 7 | useDocComments + DocComments + DocsPage | ✅ DONE | |
| Task 8 | useTickets + BoardPage + TicketCard (dnd-kit) | ✅ DONE | |
| Task 9 | BacklogPage + TicketPage + TicketDetail | ✅ DONE | |
| Task 10 | SprintsPage + EpicsPage + useSprints + useEpics | ✅ DONE | |
| Task 11 | useLabels + SearchBar | ✅ DONE | |

---

## DevOps

| Task | Description | Status | Notes |
|------|-------------|--------|-------|
| Git init + .gitignore | Repository setup | ✅ DONE | |
| Husky + commitlint | Commit message enforcement | ✅ DONE | |
| GitHub Actions — CI | Lint + test on PR | ✅ DONE | |
| GitHub Actions — CD | Deploy on merge to main | ✅ DONE | |
| GitHub Actions — Audit | Weekly dependency security audit | ✅ DONE | |
| Docker + docker-compose | All containers configured | ✅ DONE | |
| Self-hosted runner | Runner for CD workflow | ✅ DONE | |

---

## Known Bugs

> Full details in `docs/qc/bugs.csv`

| Bug ID | Domain | Severity | Title | Status |
|--------|--------|----------|-------|--------|
| BUG-AUTH-01 | Frontend | Medium | Logout does not redirect to `/login` | ✅ CLOSED |
| BUG-BE-01 | Backend | High | CORS missing PATCH + DELETE methods | ✅ CLOSED |

---

## Blocked Work

None. All frontend pages are connected to live backend APIs. Stack is fully operational.

---

## How to Use This Document

- Update **Status** column as tasks complete: `❌ NOT STARTED` → `🔄 IN PROGRESS` → `✅ DONE`
- Add new bugs to `docs/qc/bugs.csv`, then reference them here
- When the app's ticket system is live, migrate this document + bugs.csv into the app

---

## v1 Complete

All tasks done. All bugs closed. Full stack verified by Integration QC smoke test on 2026-04-10.

| Commit | Description |
|--------|-------------|
| 8e47eba | fix(backend): cors methods + health endpoint for CD pipeline |
| 3d1959b | fix(docker+frontend): resolve 7 build/config bugs found during integration QC |
| 150b34e | chore: initialize agent conversation log |
