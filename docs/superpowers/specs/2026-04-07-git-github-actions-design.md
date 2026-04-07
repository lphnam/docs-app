# Git + GitHub Actions Design

**Project:** docs-app  
**Date:** 2026-04-07  
**Scope:** Git workflow, branch strategy, CI/CD pipeline using GitHub Actions with a self-hosted runner on local Docker host.

---

## 1. Git Flow Branching Strategy

### Branch Structure

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready code. Merges here trigger auto-deploy. |
| `develop` | Integration branch. All features merge here first. |
| `feature/*` | One branch per feature or task (e.g. `feature/phase1-scaffold`) |
| `release/*` | Cut from `develop` when preparing a release (e.g. `release/1.0.0`) |
| `hotfix/*` | Cut from `main` for urgent production fixes |

### Branch Protection Rules (GitHub)

| Branch | Rules |
|--------|-------|
| `main` | Require PR, require 1 reviewer approval, require all CI checks to pass, no direct push |
| `develop` | Require PR, require 1 reviewer approval, require all CI checks to pass, no direct push |

### Commit Convention

Format: `type(scope): message`

| Type | When to use |
|------|------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `chore` | Build, tooling, dependency updates |
| `docs` | Documentation changes |
| `test` | Adding or updating tests |
| `refactor` | Code refactor with no behavior change |

Examples:
- `feat(auth): add JWT login endpoint`
- `fix(tickets): resolve status update bug`
- `chore(deps): update NestJS to v10`

---

## 2. Local Tooling

### `.gitignore`
Excludes: `node_modules/`, `dist/`, `.env`, Docker volume data, IDE files, OS files.

### `.env.example`
Committed to git. Documents all required environment variables with placeholder values. Actual `.env` is never committed.

Required variables:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=docs_app
DB_USER=postgres
DB_PASSWORD=
JWT_SECRET=
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

### PR Template (`.github/PULL_REQUEST_TEMPLATE.md`)
Standardizes PR descriptions with a checklist:
- Description of changes
- Type of change (feature / bugfix / chore)
- Tests added / updated
- CI passes locally
- Reviewer notes

### Husky + commitlint
- Installed as dev dependencies in the repo root
- `commit-msg` hook: enforces `type(scope): message` format before every commit
- `pre-push` hook: runs `tsc --noEmit` on backend and frontend before pushing
- Prevents malformed commits from ever reaching the remote

---

## 3. CI Workflow (GitHub Actions)

**File:** `.github/workflows/ci.yml`

**Triggers:** Every PR opened or updated targeting `develop` or `main`.

**Runner:** GitHub-hosted (`ubuntu-latest`) — CI does not require the local machine to be online.

### Jobs (run in parallel)

| Job | Steps | Blocks merge? |
|-----|-------|--------------|
| `lint-backend` | `tsc --noEmit`, ESLint | Yes |
| `lint-frontend` | `tsc --noEmit`, ESLint | Yes |
| `test-unit-backend` | Jest unit tests (no DB) | Yes |
| `test-unit-frontend` | Vitest unit tests | Yes |
| `test-e2e-backend` | PostgreSQL service container + `npm run test:e2e` | Yes |
| `docker-build` | `docker-compose -f docker/docker-compose.yml build` | Yes |

**Scheduled job:**

| Job | Schedule | Blocks merge? |
|-----|----------|--------------|
| `audit-deps` | Weekly (Monday 09:00 UTC) | No |

### Node Modules Caching
`node_modules` are cached per `package-lock.json` hash for both backend and frontend to reduce CI run time.

### PostgreSQL Service Container (e2e tests)
```yaml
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
```

---

## 4. CD Workflow (GitHub Actions)

**File:** `.github/workflows/cd.yml`

**Trigger:** Push to `main` (i.e. after a PR is merged).

**Runner:** Self-hosted runner registered on the local Mac Docker host.  
**Runner labels:** `self-hosted, local, docker`

### Deploy Steps

1. Checkout latest `main`
2. Copy secrets from GitHub repo secrets into `.env`
3. `docker-compose -f docker/docker-compose.yml build --pull`
4. Tag images with git SHA: `docker tag docs-app-backend docs-app-backend:${{ github.sha }}`
5. `docker-compose -f docker/docker-compose.yml up -d`
6. Health check: `curl --retry 5 --retry-delay 3 http://localhost:3000/api/health`
7. On failure: rollback to previous SHA tag + re-run `docker-compose up -d`

### GitHub Repo Secrets

| Secret | Purpose |
|--------|---------|
| `DB_PASSWORD` | PostgreSQL password |
| `JWT_SECRET` | JWT signing secret |
| `ADMIN_EMAIL` | Seed admin user email |
| `ADMIN_PASSWORD` | Seed admin user password |

### Self-hosted Runner Setup (one-time)

1. Go to GitHub repo → Settings → Actions → Runners → New self-hosted runner
2. Follow instructions to download and configure the runner on your Mac
3. Install as a service: `./svc.sh install && ./svc.sh start`
4. Runner starts automatically on machine boot

### Image Tagging for Rollback

Every deploy tags images with the git SHA:
- `docs-app-backend:latest` — always points to current deploy
- `docs-app-backend:<sha>` — retained for rollback

If health check fails, the CD job automatically redeploys the previous SHA tag.

---

## 5. Future: VPS Migration

When migrating from local Docker host to a VPS:
- Replace `self-hosted, local` runner labels with SSH-based deploy
- Use `appleboy/ssh-action` to SSH into VPS and run `docker-compose pull && up -d`
- Move secrets from GitHub repo secrets to VPS `.env` file or a secrets manager
- No changes needed to CI workflow or Git Flow

---

## Out of Scope (v1)

- Automated versioning / CHANGELOG generation (add later with `release-please` or `semantic-release`)
- Dependabot auto-PRs (add later once app is stable)
- Multi-environment deploys (staging + production)
- Container registry (GitHub Container Registry / Docker Hub) — images built locally for now
