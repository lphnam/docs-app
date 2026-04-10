# Agent Team Design — docs-app v1 Completion

> **Date:** 2026-04-10
> **Manager:** Hoang Nam Le Pham
> **Goal:** Finish docs-app v1 using a parallel specialist sub-agent team with strict quality gates

---

## Context

The docs-app project is partially complete. This design establishes a team of specialized sub-agents to finish the remaining work and ship v1.

**Remaining work at time of design:**

| Track | Work |
|-------|------|
| Backend | BUG-BE-01 (CORS fix), Task 5 (Docs API), Task 6 (Doc Comments), Task 7 (Tickets) |
| Frontend | Task 11 (useLabels + SearchBar) |
| DevOps | Self-hosted GitHub Actions runner |

---

## Team Roster

Eight agents. Two roles: **producers** (do the work) and **gatekeepers** (enforce quality).

| Agent | Role | Owns |
|-------|------|------|
| **Orchestrator** | Producer | Dispatches agents, coordinates tracks, logs manager decisions |
| **Backend Dev** | Producer | BUG-BE-01 → Task 5 → Task 6 → Task 7 (sequential within track) |
| **Frontend Dev** | Producer | Task 11 (useLabels + SearchBar) |
| **DevOps** | Producer | Self-hosted GitHub Actions runner |
| **QC** | Gatekeeper | Runs `npm run test:e2e` + live smoke test per task |
| **Code Reviewer** | Gatekeeper | Reviews diff, checks CLAUDE.md conventions, approves or flags |
| **Integration QC** | Gatekeeper | Full live-stack smoke test after all tracks converge |
| **Status Sync** | Producer | Updates `project-status.md` and `bugs.csv` after completion |

Gatekeepers have **veto power**. A task cannot advance until both QC and Code Reviewer approve.

---

## Quality Gate

Every task passes through this gate before advancing:

```
[Dev Agent completes task]
        ↓
[QC Agent] — runs test:e2e + smoke test
        ↓ (if pass)
[Code Reviewer] — reviews diff, checks conventions
        ↓ (if approve)
✅ Task advances
```

**On failure — cooperation protocol:**
The gatekeeper who finds the issue does NOT silently reject. It opens a thread in `agent-log.md` with:
1. What failed (test name, smoke step, or code line)
2. Root cause hypothesis
3. Suggested fix

Dev Agent responds, applies the fix. All three agents (Dev + QC + Reviewer) confirm resolution together. Re-gate from QC step. One focused resolution loop per issue.

**Gate passes when:**
- All `npm run test:e2e` tests pass
- Smoke test confirms feature works end-to-end in the live stack
- Code Reviewer has no unresolved comments

**Gate hard-blocks on:**
- Any failing test (zero tolerance)
- Any CORS, auth, or data integrity issue in smoke test
- CLAUDE.md violations: missing `@UseGuards`, custom primitives instead of shadcn, writes to `platform/docs/`

---

## Conversation & Request Tracking

All agent communication and manager decisions are logged to `docs/qc/agent-log.md`.

### Entry format

```
## [YYYY-MM-DD HH:MM] <From> → <To>
**Type:** request | finding | resolution | approval | rejection | decision
**Task:** <task name or bug ID>
**Message:** <content>
```

### What gets logged

| Event | Who logs |
|-------|----------|
| Manager decision | Orchestrator (immediately) |
| Task dispatched to agent | Orchestrator |
| Task complete, gate requested | Dev Agent |
| Test failure found | QC Agent |
| Code issue found | Code Reviewer |
| Fix applied | Dev Agent |
| Approval granted | QC Agent + Code Reviewer |
| Issue resolved, re-gate passed | Orchestrator |
| Integration QC result | Integration QC Agent |
| project-status.md updated | Status Sync Agent |

`project-status.md` = high-level dashboard (task statuses, open bugs).
`agent-log.md` = detailed thread (every request, finding, and decision, in order).

---

## Track Execution Order

```
START
  │
  ├── Track 1 (Backend Dev) ─────────────────────────────────────────────────────┐
  │   BUG-BE-01 → [Gate] → Task 5 → [Gate] → Task 6 → [Gate] → Task 7 → [Gate] │
  │                                                                               │
  ├── Track 2 (Frontend Dev) ─────────────────────────────────┐                 │
  │   Task 11 → [Gate]                                        │                 │
  │                                                           │                 │
  └── Track 3 (DevOps) ───────────────────────┐              │                 │
      Self-hosted runner → [Gate]             │              │                 │
                                              ▼              ▼                 ▼
                                        All tracks complete
                                               ↓
                                      Integration QC Agent
                                     (full live-stack test)
                                               ↓
                                       Status Sync Agent
                                  (project-status.md + bugs.csv)
                                               ↓
                                          ✅ v1 DONE
```

**Parallelism rules:**
- Tracks 1, 2, 3 start simultaneously
- Within Track 1, tasks are sequential (each depends on the previous passing its gate)
- Tracks 2 and 3 are fully independent — they do not wait on Track 1 or each other
- Integration QC only starts when **all three tracks** have passed all their gates
- If one track is blocked on an issue, the other tracks keep moving

---

## Manager Decision Log

All decisions made by the manager during this design session:

| Date | Decision |
|------|----------|
| 2026-04-10 | Scope: finish docs-app v1 (not ongoing team) |
| 2026-04-10 | Quality mode: strict (tests + smoke test + code review per task) |
| 2026-04-10 | Approach: Parallel Specialist Tracks (Option B) |
| 2026-04-10 | Cooperation: agents collaborate to resolve issues, not just reject |
| 2026-04-10 | Tracking: all agent conversations and manager decisions logged to agent-log.md |
