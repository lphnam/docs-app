# Git + GitHub Actions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up Git Flow branching, local commit tooling (Husky + commitlint), GitHub Actions CI/CD pipeline, and self-hosted runner for the docs-app project.

**Architecture:** Git Flow with protected `main` and `develop` branches. GitHub-hosted runners (`ubuntu-latest`) handle CI — lint, unit tests, e2e tests, docker-build — on every PR. A self-hosted runner on the local Mac handles CD — docker-compose deploy — on merge to `main`. Husky + commitlint enforce commit message conventions locally before push. Each stack (backend, frontend) has its own `.env.example`.

**Tech Stack:** Git, GitHub Actions, Husky v9, commitlint, pnpm, Docker, docker compose v2

---

## File Map

```
docs-app/
  .gitignore                              ← excludes node_modules, dist, .env, Docker volumes
  .husky/
    commit-msg                           ← blocks commits that violate type(scope): message format
    pre-push                             ← runs tsc --noEmit on backend + frontend before push
  commitlint.config.js                   ← extends @commitlint/config-conventional
  backend/
    .env.example                          ← backend env vars: DB, JWT, admin (already committed)
    package.json                          ← includes husky + commitlint as devDeps; prepare sets hooks at repo root
    pnpm-lock.yaml                        ← backend lock file
  frontend/
    .env.example                          ← frontend env vars: VITE_API_URL (already committed)
    package.json                          ← independent frontend deps
    pnpm-lock.yaml                        ← frontend lock file
  .github/
    PULL_REQUEST_TEMPLATE.md             ← standardizes PR descriptions with checklist
    workflows/
      ci.yml                             ← CI: lint + unit tests + e2e + docker-build on every PR
      cd.yml                             ← CD: docker-compose deploy on merge to main
      audit-deps.yml                     ← weekly pnpm audit on backend + frontend (non-blocking)
```

> **No root `package.json`.** Husky + commitlint are devDependencies of **both** `backend/` and `frontend/`. Each has `"prepare": "cd .. && husky"` — whichever stack a developer installs first activates the hooks. Both point to the same `.husky/` at repo root.

> **Note:** The CI lint and test jobs (`pnpm lint`, `pnpm test`, `pnpm test:e2e`) depend on scripts defined in `backend/package.json` and `frontend/package.json`. These scripts are added during Phase 1 of the main app implementation plan. The CI workflow files are created here and will become active once those scripts exist.

> **Already done:** Tasks 1 (.gitignore), 2 (per-stack .env.example) are complete and committed.

---

## Task 1: .gitignore ✅ DONE

Already committed. See commit `6254b84`.

---

## Task 2: Per-stack .env.example ✅ DONE

`backend/.env.example` and `frontend/.env.example` already committed. See commit `1899a4f`.

---

## Task 3: Husky + commitlint (both stacks, hooks at repo root)

**Files:**
- Modify: `backend/package.json` — add prepare script + husky/commitlint devDeps
- Modify: `frontend/package.json` — add prepare script + husky/commitlint devDeps
- Create: `commitlint.config.js` (repo root)
- Create: `.husky/commit-msg`
- Create: `.husky/pre-push`

- [ ] **Step 1: Add husky + commitlint to `backend/package.json`**

Add `prepare` script and devDependencies (keep all existing content):

```json
{
  "scripts": {
    "prepare": "cd .. && husky"
  },
  "devDependencies": {
    "@commitlint/cli": "^19.0.0",
    "@commitlint/config-conventional": "^19.0.0",
    "husky": "^9.0.0"
  }
}
```

- [ ] **Step 2: Add husky + commitlint to `frontend/package.json`**

Same additions (keep all existing content):

```json
{
  "scripts": {
    "prepare": "cd .. && husky"
  },
  "devDependencies": {
    "@commitlint/cli": "^19.0.0",
    "@commitlint/config-conventional": "^19.0.0",
    "husky": "^9.0.0"
  }
}
```

- [ ] **Step 3: Install backend dependencies (activates hooks)**

```bash
cd /Users/hoangnamlepham/Documents/code/native-sdk/docs-app/backend
pnpm install
```

Expected: `backend/pnpm-lock.yaml` generated. `prepare` runs `cd .. && husky`, creating `.husky/` at repo root.

- [ ] **Step 4: Create `commitlint.config.js` at repo root**

```js
module.exports = {
  extends: ['@commitlint/config-conventional'],
};
```

- [ ] **Step 5: Create `.husky/commit-msg`**

```sh
cd backend && pnpm exec commitlint --edit "$1"
```

- [ ] **Step 6: Create `.husky/pre-push`**

```sh
#!/bin/sh

# Type-check backend if it exists
if [ -f "backend/tsconfig.json" ]; then
  echo "Type-checking backend..."
  cd backend && pnpm exec tsc --noEmit && cd ..
fi

# Type-check frontend if it exists
if [ -f "frontend/tsconfig.json" ]; then
  echo "Type-checking frontend..."
  cd frontend && pnpm exec tsc --noEmit && cd ..
fi
```

- [ ] **Step 7: Make hooks executable**

```bash
chmod +x /Users/hoangnamlepham/Documents/code/native-sdk/docs-app/.husky/commit-msg
chmod +x /Users/hoangnamlepham/Documents/code/native-sdk/docs-app/.husky/pre-push
```

- [ ] **Step 8: Verify commitlint works**

```bash
cd /Users/hoangnamlepham/Documents/code/native-sdk/docs-app
echo "bad commit message" | backend/node_modules/.bin/commitlint
```

Expected: exits with non-zero (error shown).

```bash
echo "feat(auth): add login" | backend/node_modules/.bin/commitlint
```

Expected: exits with 0, no errors.

- [ ] **Step 9: Commit**

```bash
cd /Users/hoangnamlepham/Documents/code/native-sdk/docs-app
git add backend/package.json backend/pnpm-lock.yaml commitlint.config.js .husky/
git commit -m "chore: add husky and commitlint"
```

> `frontend/package.json` husky changes are committed as part of Phase 1 of the main app plan when the frontend is scaffolded.

---

## Task 4: PR Template

**Files:**
- Create: `.github/PULL_REQUEST_TEMPLATE.md`

- [ ] **Step 1: Create `.github/PULL_REQUEST_TEMPLATE.md`**

```markdown
## Description

<!-- What does this PR do? Why? -->

## Type of change

- [ ] Feature (`feat`)
- [ ] Bug fix (`fix`)
- [ ] Chore / tooling (`chore`)
- [ ] Docs (`docs`)
- [ ] Refactor (`refactor`)
- [ ] Test (`test`)

## Checklist

- [ ] Tests added or updated
- [ ] CI passes (all checks green)
- [ ] `.env.example` updated if new env vars added
- [ ] No direct commits to `main` or `develop`

## Notes for reviewer

<!-- Anything the reviewer should know? Screenshots, context, trade-offs? -->
```

- [ ] **Step 2: Commit**

```bash
git add .github/PULL_REQUEST_TEMPLATE.md
git commit -m "chore: add PR template"
```

---

## Task 5: CI Workflow

**Files:**
- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Create `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  pull_request:
    branches:
      - main
      - develop

jobs:
  lint-backend:
    name: Lint Backend
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: backend/pnpm-lock.yaml

      - name: Install dependencies
        working-directory: backend
        run: pnpm install --frozen-lockfile

      - name: Type check
        working-directory: backend
        run: pnpm exec tsc --noEmit

      - name: Lint
        working-directory: backend
        run: pnpm lint

  lint-frontend:
    name: Lint Frontend
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: frontend/pnpm-lock.yaml

      - name: Install dependencies
        working-directory: frontend
        run: pnpm install --frozen-lockfile

      - name: Type check
        working-directory: frontend
        run: pnpm exec tsc --noEmit

      - name: Lint
        working-directory: frontend
        run: pnpm lint

  test-unit-backend:
    name: Unit Tests (Backend)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: backend/pnpm-lock.yaml

      - name: Install dependencies
        working-directory: backend
        run: pnpm install --frozen-lockfile

      - name: Run unit tests
        working-directory: backend
        run: pnpm test

  test-unit-frontend:
    name: Unit Tests (Frontend)
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: frontend/pnpm-lock.yaml

      - name: Install dependencies
        working-directory: frontend
        run: pnpm install --frozen-lockfile

      - name: Run unit tests
        working-directory: frontend
        run: pnpm test

  test-e2e-backend:
    name: E2E Tests (Backend)
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_DB: docs_app_test
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: test_password
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    env:
      DB_HOST: localhost
      DB_PORT: 5432
      DB_NAME: docs_app_test
      DB_USER: postgres
      DB_PASSWORD: test_password
      JWT_SECRET: test_jwt_secret_for_ci_only
      JWT_EXPIRY: 15m
      REFRESH_TOKEN_EXPIRY: 7d
      FRONTEND_URL: http://localhost:5173
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: backend/pnpm-lock.yaml

      - name: Install dependencies
        working-directory: backend
        run: pnpm install --frozen-lockfile

      - name: Run e2e tests
        working-directory: backend
        run: pnpm test:e2e

  docker-build:
    name: Docker Build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Copy env examples for build context
        run: |
          cp backend/.env.example backend/.env
          cp frontend/.env.example frontend/.env

      - name: Build images
        run: docker compose -f docker/docker-compose.yml build
```

- [ ] **Step 2: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: add CI workflow"
```

---

## Task 6: CD Workflow

**Files:**
- Create: `.github/workflows/cd.yml`

- [ ] **Step 1: Create `.github/workflows/cd.yml`**

```yaml
name: CD

on:
  push:
    branches:
      - main

jobs:
  deploy:
    name: Deploy to Local Docker Host
    runs-on: [self-hosted, local, docker]

    steps:
      - name: Checkout latest main
        uses: actions/checkout@v4

      - name: Tag current images as previous (for rollback)
        run: |
          docker tag docs-app-backend:latest docs-app-backend:previous 2>/dev/null || true
          docker tag docs-app-frontend:latest docs-app-frontend:previous 2>/dev/null || true

      - name: Write backend .env from secrets
        run: |
          cat > backend/.env << 'ENVEOF'
          DB_HOST=localhost
          DB_PORT=5432
          DB_NAME=docs_app
          DB_USER=postgres
          DB_PASSWORD=${{ secrets.DB_PASSWORD }}
          JWT_SECRET=${{ secrets.JWT_SECRET }}
          JWT_EXPIRY=15m
          REFRESH_TOKEN_EXPIRY=7d
          FRONTEND_URL=http://localhost:5173
          ADMIN_EMAIL=${{ secrets.ADMIN_EMAIL }}
          ADMIN_PASSWORD=${{ secrets.ADMIN_PASSWORD }}
          ENVEOF

      - name: Write frontend .env from secrets
        run: |
          cat > frontend/.env << 'ENVEOF'
          VITE_API_URL=http://localhost:3000
          ENVEOF

      - name: Build images
        run: docker compose -f docker/docker-compose.yml build --pull

      - name: Tag images with git SHA
        run: |
          docker tag docs-app-backend:latest docs-app-backend:${{ github.sha }}
          docker tag docs-app-frontend:latest docs-app-frontend:${{ github.sha }}

      - name: Deploy
        run: docker compose -f docker/docker-compose.yml up -d

      - name: Health check
        run: |
          for i in $(seq 1 5); do
            if curl -sf http://localhost:3000/api/health; then
              echo "Health check passed"
              exit 0
            fi
            echo "Attempt $i failed, retrying in 3s..."
            sleep 3
          done
          echo "Health check failed after 5 attempts"
          exit 1

      - name: Rollback on failure
        if: failure()
        run: |
          echo "Rolling back to previous image..."
          docker tag docs-app-backend:previous docs-app-backend:latest 2>/dev/null || true
          docker tag docs-app-frontend:previous docs-app-frontend:latest 2>/dev/null || true
          docker compose -f docker/docker-compose.yml up -d
          echo "Rollback complete"
```

- [ ] **Step 2: Commit**

```bash
git add .github/workflows/cd.yml
git commit -m "ci: add CD workflow"
```

---

## Task 7: Audit Deps Workflow

**Files:**
- Create: `.github/workflows/audit-deps.yml`

- [ ] **Step 1: Create `.github/workflows/audit-deps.yml`**

```yaml
name: Audit Dependencies

on:
  schedule:
    - cron: '0 9 * * 1'  # Every Monday at 09:00 UTC
  workflow_dispatch:       # Allow manual trigger from GitHub UI

jobs:
  audit-backend:
    name: Audit Backend Dependencies
    runs-on: ubuntu-latest
    continue-on-error: true
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: backend/pnpm-lock.yaml

      - name: Install dependencies
        working-directory: backend
        run: pnpm install --frozen-lockfile

      - name: Run audit
        working-directory: backend
        run: pnpm audit --audit-level=high

  audit-frontend:
    name: Audit Frontend Dependencies
    runs-on: ubuntu-latest
    continue-on-error: true
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: latest

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
          cache-dependency-path: frontend/pnpm-lock.yaml

      - name: Install dependencies
        working-directory: frontend
        run: pnpm install --frozen-lockfile

      - name: Run audit
        working-directory: frontend
        run: pnpm audit --audit-level=high
```

- [ ] **Step 2: Commit**

```bash
git add .github/workflows/audit-deps.yml
git commit -m "ci: add weekly dependency audit workflow"
```

---

## Task 8: Push to GitHub + Branch Protection Rules

- [ ] **Step 1: Create develop branch and push both branches**

```bash
git checkout -b develop
git push -u origin main
git push -u origin develop
```

Expected: Both `main` and `develop` visible on GitHub.

- [ ] **Step 2: Set branch protection for `main`**

GitHub UI: **Settings → Branches → Add branch protection rule**

- Branch name pattern: `main`
- ✅ Require a pull request before merging
- ✅ Require approvals: **1**
- ✅ Require status checks to pass before merging
  - Search and add: `Lint Backend`, `Lint Frontend`, `Unit Tests (Backend)`, `Unit Tests (Frontend)`, `E2E Tests (Backend)`, `Docker Build`
- ✅ Require branches to be up to date before merging
- ✅ Do not allow bypassing the above settings

Click **Create**.

- [ ] **Step 3: Set branch protection for `develop`**

Repeat Step 2 exactly, with branch name pattern: `develop`.

- [ ] **Step 4: Add GitHub repo secrets**

GitHub UI: **Settings → Secrets and variables → Actions → New repository secret**

| Secret name | Value |
|-------------|-------|
| `DB_PASSWORD` | Your PostgreSQL password |
| `JWT_SECRET` | Run `openssl rand -base64 32` and paste the output |
| `ADMIN_EMAIL` | Admin user email address |
| `ADMIN_PASSWORD` | Admin user password |

Generate a secure JWT secret with:

```bash
openssl rand -base64 32
```

---

## Task 9: Register Self-Hosted Runner

This task is done once in the GitHub UI + terminal. No files are committed.

- [ ] **Step 1: Open runner settings**

GitHub repo → **Settings → Actions → Runners → New self-hosted runner**

Select your Mac architecture:
- Apple Silicon (M1/M2/M3): choose **macOS, ARM64**
- Intel Mac: choose **macOS, x64**

- [ ] **Step 2: Download, configure, and start the runner**

Follow the exact commands GitHub shows on the page. When the config script asks:

- **Runner name:** `local-mac`
- **Additional labels:** `local,docker` (GitHub prepends `self-hosted` automatically)
- **Work folder:** press Enter to accept default (`_work`)

- [ ] **Step 3: Install runner as a background service**

```bash
sudo ./svc.sh install
sudo ./svc.sh start
```

Expected: Runner starts as a system service and survives machine reboots.

- [ ] **Step 4: Verify runner is online**

GitHub → **Settings → Actions → Runners**

The `local-mac` runner should show status **Idle** (green dot).

- [ ] **Step 5: Test CD triggers on next merge to main**

After the app scaffold is complete (Phase 1 of the main plan), merge a feature branch into `main` via PR. The CD workflow should appear under **Actions** and deploy automatically.

---

## Self-Review Notes

- **Spec coverage:** All requirements covered across 9 tasks.
- **Package manager:** pnpm throughout — all CI jobs use `pnpm/action-setup@v4` + `pnpm install --frozen-lockfile`.
- **Env files:** Per-stack — `backend/.env.example` and `frontend/.env.example`. CD writes `backend/.env` and `frontend/.env` from GitHub secrets.
- **Rollback strategy:** Uses `previous` image tag (simple, reliable for local Docker host).
- **CI runner:** GitHub-hosted (`ubuntu-latest`) — CI works even when your Mac is offline.
- **CD runner:** Self-hosted (`local-mac`) — CD requires your Mac to be running with the runner service active.
- **Lint/test jobs:** Will fail until `pnpm lint`, `pnpm test`, `pnpm test:e2e` scripts are defined in `backend/package.json` and `frontend/package.json` — added during Phase 1 of the main app plan.
