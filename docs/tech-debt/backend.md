# Backend Tech Debt

Items identified during code review but deferred. Convert to tickets once the PM system is live.

---

## Open

- [ ] **DocComment.parentId missing FK relation**
  - `src/doc-comments/entities/doc-comment.entity.ts`
  - `parentId` is a raw `uuid` column with no TypeORM relation or FK constraint. Orphaned child comments will persist when a parent is deleted. Should be a `@ManyToOne(() => DocComment, { nullable: true, onDelete: 'SET NULL' })` with `@JoinColumn({ name: 'parent_id' })`.
  - Severity: High

- [ ] **Epic and Sprint status fields are untyped strings — no enum or DB constraint**
  - `src/epics/entities/epic.entity.ts`, `src/sprints/entities/sprint.entity.ts`
  - Both use `@Column() status: string` with a hardcoded default. Any invalid value can be written to the DB. Should use typed enums (`EpicStatus`, `SprintStatus`) with `@Column({ type: 'enum', enum: EpicStatus })`, matching the pattern in `ticket.entity.ts`.
  - Severity: Medium

- [ ] **`synchronize: true` fires when NODE_ENV is unset**
  - `src/app.module.ts`
  - Condition is `config.get('NODE_ENV') !== 'production'` — if NODE_ENV is missing, `undefined !== 'production'` is `true` and TypeORM auto-syncs the schema. Change to `=== 'development'` to make the default safe.
  - Severity: Medium

- [ ] **E2E test user not deleted in afterAll**
  - `test/auth.e2e-spec.ts`
  - Test user is created in `beforeAll` but only cleaned up at the start of the next run (via `delete` in `beforeAll`). Add `await userRepo.delete({ email: 'test@example.com' })` inside `afterAll` before `app.close()`.
  - Severity: Low

- [ ] **All Ticket relations are `eager: true`**
  - `src/tickets/entities/ticket.entity.ts`
  - `assignee`, `epic`, `sprint`, and `labels` are all eager-loaded. Every `find()` performs 4 JOINs regardless of context. Consider lazy or explicit loading in the tickets service when it is built.
  - Severity: Low

---

## Resolved

<!-- Move items here when addressed, with the PR or commit reference. -->
