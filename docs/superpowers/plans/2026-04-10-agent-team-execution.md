# Agent Team Execution Plan — docs-app v1 Completion

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship docs-app v1 by fixing the two remaining code issues (health endpoint + CORS), setting up the self-hosted CD runner, and syncing all documentation to reflect the true project state.

**Architecture:** Three parallel tracks (Backend Dev, DevOps, Status Sync) each gated by QC + Code Review before converging at Integration QC. Every agent conversation and manager decision is logged to `docs/qc/agent-log.md`.

**Tech Stack:** NestJS + Fastify, TypeORM, PostgreSQL, React + Vite + shadcn/ui, Docker + docker-compose, GitHub Actions (self-hosted runner)

**Design spec:** `docs/superpowers/specs/2026-04-10-agent-team-design.md`

---

## Project Reality Check

`project-status.md` was last updated 2026-04-09 and is stale. **Actual state as of 2026-04-10:**

| Item | Real Status | Notes |
|------|-------------|-------|
| Backend Tasks 1–9 | ✅ ALL DONE | Code, tests, e2e all exist |
| Frontend Tasks 1–11 | ✅ ALL DONE | useLabels + SearchBar implemented |
| DevOps Tasks 1–6 | ✅ DONE | Docker, CI, CD, audit all set up |
| BUG-AUTH-01 | ✅ FIXED | Commit 17dbc94 |
| BUG-BE-01 | ❌ OPEN | CORS missing PATCH/DELETE/PUT/OPTIONS |
| Health endpoint | ❌ MISSING | CD workflow pings `/api/health` — 404s today |
| Self-hosted runner | ❌ NOT STARTED | CD job `runs-on: [self-hosted, local, docker]` |

---

## Agent Workflow Protocol

Every task follows this gate before advancing:

```
[Dev/DevOps Agent completes task]
        ↓
[QC Agent] — runs npm run test:e2e (backend) or npm run build (frontend) + smoke test
        ↓ pass
[Code Reviewer Agent] — reads diff, checks CLAUDE.md conventions
        ↓ approve
✅ Task advances to next task
```

**On failure:** Gatekeeper logs issue in `docs/qc/agent-log.md` with: (1) what failed, (2) root cause hypothesis, (3) suggested fix. Dev Agent applies fix. All three re-confirm. Re-gate from QC step.

**Log format** (`docs/qc/agent-log.md`):
```
## [YYYY-MM-DD HH:MM] <From> → <To>
**Type:** request | finding | resolution | approval | rejection | decision
**Task:** <task name>
**Message:** <content>
```

---

## File Structure

**Files to create:**
- `docs/qc/agent-log.md` — agent conversation and decision log (initialize in Task 0)

**Files to modify:**
- `backend/src/main.ts` — fix CORS + add health endpoint
- `docs/qc/project-status.md` — sync to true current state
- `docs/qc/bugs.csv` — close BUG-AUTH-01, close BUG-BE-01 after fix

---

## Task 0: Initialize Agent Log

**Agent:** Orchestrator  
**Track:** Pre-flight (runs before all tracks)

**Files:**
- Create: `docs/qc/agent-log.md`

- [ ] **Step 1: Create agent-log.md with header and manager decisions**

```markdown
# docs-app Agent Log

> All agent requests, findings, resolutions, approvals, and manager decisions are recorded here.
> Format: `## [YYYY-MM-DD HH:MM] <From> → <To>` followed by Type, Task, Message fields.

---

## [2026-04-10] Manager → Team
**Type:** decision
**Task:** Project scope
**Message:** Finish docs-app v1 using parallel specialist sub-agent tracks.

## [2026-04-10] Manager → Team
**Type:** decision
**Task:** Quality mode
**Message:** Strict — tests pass + smoke test + code review required per task before advancing.

## [2026-04-10] Manager → Team
**Type:** decision
**Task:** Approach
**Message:** Parallel Specialist Tracks (Option B) — Backend, Frontend, DevOps run simultaneously with shared QC + Code Review gatekeepers.

## [2026-04-10] Manager → Team
**Type:** decision
**Task:** Cooperation
**Message:** Agents collaborate to resolve issues; gatekeepers provide diagnosis + suggested fix, not just rejection.

## [2026-04-10] Manager → Team
**Type:** decision
**Task:** Tracking
**Message:** All agent conversations and manager decisions logged to docs/qc/agent-log.md.
```

- [ ] **Step 2: Commit**

```bash
git add docs/qc/agent-log.md
git commit -m "chore: initialize agent conversation log"
```

---

## Track 1 — Backend Dev Agent

### Task 1: Fix CORS + Add Health Endpoint

**Agent:** Backend Dev  
**Files:**
- Modify: `backend/src/main.ts`

**Context:**  
`main.ts` line 8 calls `app.enableCors()` with only `origin`. The CD workflow (`docker/docker-compose.yml` / `.github/workflows/cd.yml`) pings `GET /api/health` — this endpoint does not exist. Both must be fixed before CD can succeed.

- [ ] **Step 1: Write the e2e test for CORS preflight**

Add to `backend/test/auth.e2e-spec.ts` inside the `describe` block, before `afterAll`:

```typescript
it('OPTIONS preflight allows PATCH and DELETE', async () => {
  const res = await request(app.getHttpServer())
    .options('/api/auth/login')
    .set('Origin', 'http://localhost:5173')
    .set('Access-Control-Request-Method', 'PATCH')
    .set('Access-Control-Request-Headers', 'authorization,content-type');
  // Fastify CORS returns 204 for preflight
  expect(res.status).toBe(204);
  const methods = res.headers['access-control-allow-methods'] || '';
  expect(methods).toContain('PATCH');
  expect(methods).toContain('DELETE');
});
```

- [ ] **Step 2: Write the e2e test for health endpoint**

Add to `backend/test/auth.e2e-spec.ts` (no auth required):

```typescript
it('GET /api/health returns ok', async () => {
  const res = await request(app.getHttpServer()).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('ok');
});
```

- [ ] **Step 3: Run tests to verify they fail**

```bash
cd backend && npm run test:e2e -- --testPathPattern=auth
```

Expected output: 2 failures — `OPTIONS preflight` and `GET /api/health`.

- [ ] **Step 4: Fix CORS and add health endpoint in main.ts**

Replace the full contents of `backend/src/main.ts`:

```typescript
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.setGlobalPrefix('api');

  // Health endpoint for CD pipeline
  const httpAdapter = app.getHttpAdapter();
  httpAdapter.get('/api/health', (_req: any, reply: any) => {
    reply.send({ status: 'ok' });
  });

  await app.listen(3000, '0.0.0.0');
  console.log('Backend running on http://localhost:3000');
}
bootstrap();
```

- [ ] **Step 5: Run tests to verify they pass**

```bash
cd backend && npm run test:e2e -- --testPathPattern=auth
```

Expected: All tests pass including the 2 new ones.

- [ ] **Step 6: Run all e2e tests**

```bash
cd backend && npm run test:e2e
```

Expected: All test suites pass.

- [ ] **Step 7: Commit**

```bash
git add backend/src/main.ts backend/test/auth.e2e-spec.ts
git commit -m "fix(backend): cors methods + health endpoint for CD pipeline

- Add PATCH/PUT/DELETE/OPTIONS to enableCors methods
- Add GET /api/health used by CD health check
- Add e2e tests for both fixes

Closes BUG-BE-01"
```

**--- QUALITY GATE ---**

- [ ] **Step 8: QC Agent — run full e2e suite**

```bash
cd backend && npm run test:e2e
```

Expected: All suites pass. If any fail, log in `agent-log.md` and return to Backend Dev Agent.

- [ ] **Step 9: QC Agent — smoke test**

With the stack running (`docker compose -f docker/docker-compose.yml up -d`):

```bash
# Test health endpoint
curl -sf http://localhost:3000/api/health
# Expected: {"status":"ok"}

# Test CORS preflight for PATCH
curl -sv -X OPTIONS http://localhost:3000/api/tickets/any-id \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: PATCH" \
  2>&1 | grep -i "access-control-allow-methods"
# Expected line contains: PATCH, DELETE
```

- [ ] **Step 10: Code Reviewer Agent — review diff**

Check `git diff HEAD~1`:
- `main.ts`: `enableCors` has `methods` array with GET/HEAD/POST/PATCH/PUT/DELETE/OPTIONS ✓
- `main.ts`: health route registered before `app.listen` ✓
- `main.ts`: no writes to `platform/docs/` ✓
- `auth.e2e-spec.ts`: two new tests, no skipped tests ✓

Log approval in `agent-log.md`:
```
## [YYYY-MM-DD HH:MM] Code Reviewer → Orchestrator
**Type:** approval
**Task:** Task 1 — Fix CORS + Health Endpoint
**Message:** Diff approved. CORS methods complete, health endpoint registered correctly, tests added.
```

---

## Track 3 — DevOps Agent

### Task 2: Self-Hosted GitHub Actions Runner

**Agent:** DevOps  
**Track:** Runs in parallel with Track 1

**Context:**  
`.github/workflows/cd.yml` requires `runs-on: [self-hosted, local, docker]`. Without a registered runner with these labels, all CD runs queue forever and never execute. The runner must be set up on the local machine that has Docker installed.

- [ ] **Step 1: Navigate to the repository runner registration page**

Open: `https://github.com/<owner>/docs-app/settings/actions/runners/new`  
Select: **macOS** + **x64**

Copy the token shown under "Configure" — it is valid for 1 hour.

- [ ] **Step 2: Create runner directory and download**

```bash
mkdir -p ~/actions-runner && cd ~/actions-runner
curl -o actions-runner-osx-x64.tar.gz -L \
  https://github.com/actions/runner/releases/download/v2.315.0/actions-runner-osx-x64-2.315.0.tar.gz
tar xzf ./actions-runner-osx-x64.tar.gz
```

- [ ] **Step 3: Configure with repo labels**

```bash
./config.sh \
  --url https://github.com/<owner>/docs-app \
  --token <REGISTRATION_TOKEN> \
  --name "local-docker-runner" \
  --labels "self-hosted,local,docker" \
  --work "_work"
```

When prompted for runner group: press Enter (default).  
When prompted for name: accept default or type `local-docker-runner`.

- [ ] **Step 4: Install and start as a background service (macOS)**

```bash
cd ~/actions-runner
sudo ./svc.sh install
sudo ./svc.sh start
```

- [ ] **Step 5: Verify runner is online**

```bash
sudo ./svc.sh status
```

Expected output includes: `active (running)`

Also check: `https://github.com/<owner>/docs-app/settings/actions/runners`  
Runner `local-docker-runner` should show **Idle** (green).

- [ ] **Step 6: Log completion in agent-log.md**

```
## [YYYY-MM-DD HH:MM] DevOps Agent → Orchestrator
**Type:** request
**Task:** Task 2 — Self-Hosted Runner
**Message:** Runner installed and online at ~/actions-runner with labels [self-hosted, local, docker]. Status: Idle on GitHub.
```

**--- QUALITY GATE ---**

- [ ] **Step 7: QC Agent — smoke test the runner**

Trigger a CD run by pushing a test commit to `main`:

```bash
git commit --allow-empty -m "chore: trigger CD smoke test"
git push origin main
```

Navigate to: `https://github.com/<owner>/docs-app/actions`  
Expected: CD workflow picks up the job (no longer "Queued" indefinitely) and executes.

The health check step (`curl -sf http://localhost:3000/api/health`) should pass once Task 1 is also merged.

- [ ] **Step 8: Code Reviewer Agent — verify runner config**

Check runner labels at `https://github.com/<owner>/docs-app/settings/actions/runners`:
- Labels include `self-hosted`, `local`, `docker` ✓
- Runner status: Idle ✓
- No secrets or tokens stored in the repo ✓

Log approval:
```
## [YYYY-MM-DD HH:MM] Code Reviewer → Orchestrator
**Type:** approval
**Task:** Task 2 — Self-Hosted Runner
**Message:** Runner online with correct labels. No repo changes. CD workflow can now execute.
```

---

## Task 3: Integration QC — Full Live Stack Test

**Agent:** Integration QC  
**Trigger:** Runs after **both** Track 1 and Track 3 gates pass

- [ ] **Step 1: Start full stack**

```bash
cd /path/to/docs-app
docker compose -f docker/docker-compose.yml up -d --build
sleep 10
```

- [ ] **Step 2: Health check**

```bash
curl -sf http://localhost:3000/api/health
```

Expected: `{"status":"ok"}`

- [ ] **Step 3: Auth smoke test**

```bash
# Login
TOKEN=$(curl -sf -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"<ADMIN_PASSWORD>"}' \
  | jq -r '.access_token')

# /me
curl -sf http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN" | jq '.email'
# Expected: "admin@example.com"
```

- [ ] **Step 4: Docs API smoke test**

```bash
curl -sf http://localhost:3000/api/docs/tree \
  -H "Authorization: Bearer $TOKEN" | jq 'length'
# Expected: number > 0 (file tree not empty)
```

- [ ] **Step 5: Tickets PATCH smoke test (validates CORS fix)**

```bash
# Create ticket
TICKET_ID=$(curl -sf -X POST http://localhost:3000/api/tickets \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Integration test ticket","priority":"low"}' | jq -r '.id')

# PATCH it (previously blocked by BUG-BE-01)
curl -sf -X PATCH http://localhost:3000/api/tickets/$TICKET_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}' | jq '.status'
# Expected: "done"

# DELETE it
curl -sf -X DELETE http://localhost:3000/api/tickets/$TICKET_ID \
  -H "Authorization: Bearer $TOKEN"
# Expected: 200 or 204
```

- [ ] **Step 6: Frontend smoke test**

Open `http://localhost:5173` in browser:
- Login page renders ✓
- Login with admin credentials succeeds ✓
- Sidebar shows Docs, Board, Backlog, Sprints, Epics ✓
- SearchBar renders in header ✓
- Docs tree renders content ✓

- [ ] **Step 7: Log result**

```
## [YYYY-MM-DD HH:MM] Integration QC → Orchestrator
**Type:** approval
**Task:** Integration QC
**Message:** Full stack passes. Health OK. Auth OK. Docs API OK. PATCH/DELETE unblocked. Frontend renders. v1 ready.
```

---

## Task 4: Status Sync

**Agent:** Status Sync  
**Trigger:** Runs after Integration QC approves

**Files:**
- Modify: `docs/qc/project-status.md`
- Modify: `docs/qc/bugs.csv`

- [ ] **Step 1: Update project-status.md summary table**

Replace the Summary table:

```markdown
| Domain | Done | In Progress | Not Started | Blocked |
|--------|------|-------------|-------------|---------|
| Backend | 9 / 9 | 0 | 0 | 0 |
| Frontend | 11 / 11 | 0 | 0 | 0 |
| DevOps | 7 / 7 | 0 | 0 | 0 |
| **Bugs open** | | | | **0** |
```

- [ ] **Step 2: Update all Backend task statuses to ✅ DONE**

Update Tasks 5–9 in the Backend table from `❌ NOT STARTED` to `✅ DONE`.

- [ ] **Step 3: Update Frontend task 11 to ✅ DONE**

Update Task 11 from `❌ NOT STARTED` to `✅ DONE`.

- [ ] **Step 4: Update DevOps self-hosted runner to ✅ DONE**

Update the self-hosted runner row from `❌ NOT STARTED` to `✅ DONE`.

- [ ] **Step 5: Clear Blocked Work section**

Replace "Blocked Work" section content with:

```markdown
## Blocked Work

None. All frontend pages are connected to live backend APIs.
```

- [ ] **Step 6: Update Known Bugs table**

Update both bugs to CLOSED:

```markdown
| BUG-AUTH-01 | Frontend | Medium | Logout does not redirect to `/login` | ✅ CLOSED — fixed commit 17dbc94 |
| BUG-BE-01 | Backend | High | CORS missing PATCH + DELETE methods | ✅ CLOSED — fixed in Task 1 |
```

- [ ] **Step 7: Update bugs.csv**

Change Status column for both rows from `OPEN` to `CLOSED` and fill in Fixed Date (`2026-04-09` for BUG-AUTH-01, today's date for BUG-BE-01).

- [ ] **Step 8: Update Last updated date in project-status.md**

Change `> **Last updated:** 2026-04-09` to today's date.

- [ ] **Step 9: Log and commit**

Add final entry to `agent-log.md`:
```
## [YYYY-MM-DD HH:MM] Status Sync → Manager
**Type:** resolution
**Task:** docs-app v1 completion
**Message:** project-status.md synced. All 27 tasks done. 0 open bugs. v1 COMPLETE.
```

```bash
git add docs/qc/project-status.md docs/qc/bugs.csv docs/qc/agent-log.md
git commit -m "docs(qc): sync project status — v1 complete, all bugs closed"
```

---

## Completion Criteria

v1 is done when all of the following are true:

- [ ] `GET /api/health` returns `{"status":"ok"}`
- [ ] `OPTIONS` preflight returns `PATCH` and `DELETE` in `access-control-allow-methods`
- [ ] Self-hosted runner is **Idle** in GitHub Settings
- [ ] CD workflow executes successfully on push to `main`
- [ ] All backend e2e test suites pass
- [ ] Integration QC Agent has logged approval in `agent-log.md`
- [ ] `project-status.md` shows 0 open bugs and all tasks ✅ DONE
