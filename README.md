# SaaS Forge

**Language**: English | [中文](README.zh-CN.md)

## Table of Contents

- [Overview](#overview)
- [Highlights](#highlights)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Repository Layout](#repository-layout)
- [Requirements](#requirements)
- [Local Development](#local-development)
- [Deployment Guide](#deployment-guide)
- [Environment Variables](#environment-variables)
- [Common Commands](#common-commands)
- [Data and Permission Maintenance](#data-and-permission-maintenance)
- [Testing](#testing)
- [Commit Messages](#commit-messages)
- [中文文档](README.zh-CN.md)

## Overview

SaaS Forge is a TypeScript full-stack starter for admin workspaces and SaaS products. It is organized as a monorepo and ships with authentication, user management, RBAC, permission-based navigation, audit logs, file storage, cache infrastructure, database migrations, and end-to-end tests.

The goal is simple: start from a working SaaS foundation instead of rebuilding the same platform primitives for every project.

## Highlights

- **Complete authentication flow**: Better Auth integration with email/password sign-in, phone OTP, password reset, social provider extension points, and session management.
- **RBAC access control**: users, roles, permissions, role-permission bindings, user-role assignment, super-admin protection, and user access snapshots.
- **Permission-driven menus**: the menu tree is stored in the database and automatically filtered by the current user's permissions.
- **Audit logs**: authentication and admin actions are recorded with pagination, filters, and a detail view.
- **Flexible cache layer**: local LRU, Redis, and multi-level cache support for menu trees, permission snapshots, and Better Auth secondary storage.
- **Clear package boundaries**: API, Web, Contracts, Database, and Shared packages are separated; DTOs, schemas, and permission codes are centralized.
- **Deployment-ready workflow**: Drizzle migrations, incremental permission sync, incremental menu sync, Docker Compose development services, and Playwright E2E tests.

## Screenshots

### Profile and Account Security

![Profile and account security](docs/screenshots/profile.png)

### User Management

![User management](docs/screenshots/user-management.png)

### Role Management

![Role management](docs/screenshots/role-management.png)

### Audit Logs

![Audit logs](docs/screenshots/audit-logs.png)

## Tech Stack

| Area | Stack |
| --- | --- |
| Monorepo | pnpm workspace, Turborepo |
| Web | Next.js 15, React 19, Tailwind CSS, next-intl, React Query |
| API | NestJS 11, Better Auth, Drizzle ORM |
| Database | PostgreSQL, Drizzle Kit |
| Cache | LRU cache, Redis, Multi-level cache |
| Storage | S3-compatible storage, MinIO |
| Notifications | SMTP mail, SMS webhook provider |
| Tests | Jest, Playwright, Testcontainers |

## Repository Layout

```text
saas-forge/
  api/                         NestJS API service
  web/                         Next.js web application
  packages/
    contracts/                 Shared DTOs, schemas, permission definitions, constants
    database/                  Drizzle schema, migrations, seed and sync scripts
    shared/                    Shared runtime utilities
  tests/                       Playwright E2E tests
  deploy/dev/docker/           Local Postgres, Redis, Mailpit, MinIO
  tooling/                     Test and build configuration
```

## Requirements

- Node.js 22+
- pnpm 10.33.0+
- Docker or Docker Desktop
- PostgreSQL 16+
- Redis 7+ if `CACHE_TYPE=redis` or `CACHE_TYPE=multi-level`
- S3-compatible object storage, such as MinIO, AWS S3, or Cloudflare R2
- SMTP service for verification and password reset emails

## Local Development

Install dependencies:

```bash
pnpm install
```

Start local infrastructure:

```bash
docker compose -f deploy/dev/docker/docker-compose.yml up -d
```

Run database migrations:

```bash
pnpm --filter @saas-forge/database db:migrate:dev
```

Seed the development database. This is destructive and must not be used for production data:

```bash
NODE_ENV=development pnpm --filter @saas-forge/database exec tsx src/seed/seed.ts
```

Start the API and web app:

```bash
pnpm dev
```

Default local services:

- Web: `http://localhost:3000`
- API: `http://localhost:4000`
- Mailpit: `http://localhost:8025`
- MinIO Console: `http://localhost:9001`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

Local settings are loaded from `.env.development`. If you change exported contracts, build the contracts package before running dependent packages:

```bash
pnpm --filter @saas-forge/contracts build
```

## Deployment Guide

The project is deployable as two services: API and Web. The steps below work for servers, container platforms, and most PaaS environments.

## 1. Prepare Infrastructure

Production needs:

- PostgreSQL database
- Redis, recommended for production cache and Better Auth secondary storage
- S3-compatible object storage with an avatar bucket
- SMTP service
- Optional SMS webhook service

Do not reuse development passwords, OAuth secrets, or default MinIO credentials in production.

## 2. Configure API Environment Variables

The API can load `.env.production`, or you can inject variables through your deployment platform.

Minimal production example:

```bash
NODE_ENV=production
PORT=4000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB_NAME
TRUSTED_ORIGINS=https://app.example.com

BETTER_AUTH_URL=https://api.example.com
BETTER_AUTH_USE_SECONDARY_STORAGE=true
AUTH_SECONDARY_STORAGE_PREFIX=better-auth:secondary:
AUTH_PHONE_EMAIL_DOMAIN=phone.local

CACHE_TYPE=redis
CACHE_TTL=300
CACHE_NULL_TTL=30
REDIS_MODE=standalone
REDIS_HOST=redis.example.com
REDIS_PORT=6379
REDIS_DB=0
REDIS_USERNAME=default
REDIS_PASSWORD=CHANGE_ME
REDIS_KEY_PREFIX=saas:

STORAGE_ENDPOINT=https://s3.example.com
STORAGE_BUCKET=avatars
STORAGE_REGION=us-east-1
STORAGE_ACCESS_KEY_ID=CHANGE_ME
STORAGE_SECRET_ACCESS_KEY=CHANGE_ME
STORAGE_FORCE_PATH_STYLE=true
STORAGE_PUBLIC_ROUTE_PREFIX=/api/avatar

SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=CHANGE_ME
SMTP_PASS=CHANGE_ME
SMTP_DEFAULT_FROM="SaaS Forge <noreply@example.com>"

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
WECHAT_CLIENT_ID=
WECHAT_CLIENT_SECRET=
SMS_WEBHOOK_URL=
SMS_WEBHOOK_TOKEN=
```

## 3. Configure Web Environment Variables

The Web service must know where the API is:

```bash
NODE_ENV=production
API_BASE_URL=https://api.example.com
NEXT_PUBLIC_AUTH_URL=https://api.example.com
```

`API_BASE_URL` is used by Next.js rewrites so browser requests to `/api/*` are proxied to the API service. `NEXT_PUBLIC_AUTH_URL` is used by the browser-side auth client.

## 4. Build

In CI or on the deployment host:

```bash
pnpm install --frozen-lockfile
pnpm build
```

Service-by-service build:

```bash
pnpm --filter @saas-forge/contracts build
pnpm --filter @saas-forge/shared build
pnpm --filter @saas-forge/database build
pnpm --filter @saas-forge/api build
pnpm --filter @saas-forge/web build
```

## 5. Run Database Migrations

Apply production migrations:

```bash
NODE_ENV=production pnpm --filter @saas-forge/database db:migrate:prod
```

Migrations are stored in `packages/database/drizzle`. Do not run `src/seed/seed.ts` in production. It is a development-only destructive seed and refuses to run with `NODE_ENV=production`.

## 6. Sync Permissions and Menus

Permissions and system menus are code-driven data. On first deployment, and whenever permission definitions or system menus change, run:

```bash
NODE_ENV=production pnpm --filter @saas-forge/database db:seed:permissions
NODE_ENV=production pnpm --filter @saas-forge/database db:seed:menus
```

`db:seed:permissions` inserts or updates permissions incrementally and does not remove existing role permission assignments.

`db:seed:menus` syncs system menus incrementally. It inserts new menus, updates changed menus, and removes system menus that no longer exist in `packages/database/src/seed/initData.ts`. It depends on the permission table, so run permission sync first.

If the API uses Redis cache, the menu tree may still be cached. The logical cache key is `menu:tree:all`. If `REDIS_KEY_PREFIX=saas:`, the actual Redis key is `saas:menu:tree:all`.

After menu sync, delete that key, restart the API, or wait for the TTL to expire. If `CACHE_TYPE=lru`, the cache lives inside the API process and external scripts cannot clear it; restart the API or wait for TTL.

## 7. Start Services

Start the API:

```bash
pnpm --filter @saas-forge/api start
```

Start the Web service:

```bash
pnpm --filter @saas-forge/web start
```

Recommended production routing:

- `https://app.example.com` -> Web
- `https://api.example.com` -> API
- Web `API_BASE_URL` -> API public origin
- API `TRUSTED_ORIGINS` includes the Web public origin

## Environment Variables

## Common

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development`, `production`, or `test` |
| `PORT` | API | API listen port, commonly `4000` |
| `LOG_LEVEL` | No | Logger level, defaults to `info` |

## Database

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by API, migrations, and seed scripts |

## Web

| Variable | Required | Description |
| --- | --- | --- |
| `API_BASE_URL` | Yes | API origin used by Next.js rewrites |
| `NEXT_PUBLIC_AUTH_URL` | Yes | API origin used by the browser auth client |

## Authentication

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_URL` | Yes | Public API origin for Better Auth, for example `https://api.example.com` |
| `TRUSTED_ORIGINS` | Yes | Allowed frontend origins, comma-separated |
| `BETTER_AUTH_USE_SECONDARY_STORAGE` | Recommended | Set to `true` to use the system cache as Better Auth secondary storage |
| `AUTH_SECONDARY_STORAGE_PREFIX` | No | Key prefix for Better Auth secondary storage |
| `AUTH_PHONE_EMAIL_DOMAIN` | No | Temporary email domain for phone users, usually `phone.local` |
| `AUTH_ERROR_URL` | No | Better Auth error redirect URL |
| `FRONTEND_ORIGIN` / `WEB_ORIGIN` | No | Fallback origin for auth error redirects |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | No | Google OAuth |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | No | GitHub OAuth |
| `WECHAT_CLIENT_ID` / `WECHAT_CLIENT_SECRET` | No | WeChat OAuth |
| `WECHAT_LANG` | No | WeChat login language |

## OTP and Rate Limits

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SMS_OTP_LENGTH` | No | SMS OTP length, default `6` |
| `BETTER_AUTH_SMS_OTP_EXPIRES_IN` | No | SMS OTP expiration in seconds, default `300` |
| `BETTER_AUTH_SMS_OTP_ALLOWED_ATTEMPTS` | No | SMS OTP allowed attempts, default `3` |
| `BETTER_AUTH_EMAIL_OTP_LENGTH` | No | Email OTP length, default `6` |
| `BETTER_AUTH_EMAIL_OTP_EXPIRES_IN` | No | Email OTP expiration in seconds, default `300` |
| `BETTER_AUTH_EMAIL_OTP_ALLOWED_ATTEMPTS` | No | Email OTP allowed attempts, default `3` |
| `BETTER_AUTH_EMAIL_OTP_RATE_LIMIT_WINDOW` | No | Email OTP rate-limit window in seconds, default `60` |
| `BETTER_AUTH_EMAIL_OTP_RATE_LIMIT_MAX` | No | Max email OTP requests per window, default `3` |

## Cache and Redis

| Variable | Required | Description |
| --- | --- | --- |
| `CACHE_TYPE` | Yes | `lru`, `redis`, or `multi-level` |
| `CACHE_TTL` | No | Default cache TTL in seconds |
| `CACHE_NULL_TTL` | No | Null-value cache TTL in seconds |
| `CACHE_LRU_MAX` | Recommended for local cache | Max LRU entries |
| `CACHE_LRU_TTL` | Recommended for local cache | LRU TTL in seconds |
| `CACHE_L1_MAX` | Recommended for multi-level | L1 local cache max entries |
| `CACHE_L1_TTL` | Recommended for multi-level | L1 local cache TTL in seconds |
| `CACHE_BACKFILL_TTL` | No | TTL used when backfilling L1 from L2 |
| `REDIS_MODE` | Required for Redis | `standalone`, `cluster`, or `sentinel` |
| `REDIS_URL` | Optional for standalone | Redis URL, used first when present |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_DB` | Optional for standalone | Standalone Redis settings when `REDIS_URL` is not used |
| `REDIS_USERNAME` / `REDIS_PASSWORD` | Depends on Redis | Redis authentication |
| `REDIS_KEY_PREFIX` | No | Redis key prefix, for example `saas:` |
| `REDIS_CLUSTER_NODES` | Required for cluster | Comma-separated `host:port` list |
| `REDIS_SENTINEL_MASTER_NAME` | Required for sentinel | Sentinel master name |
| `REDIS_SENTINELS` | Required for sentinel | Comma-separated sentinel `host:port` list |
| `REDIS_TLS_ENABLED` | No | Enables Redis TLS |
| `REDIS_SENTINEL_USERNAME` / `REDIS_SENTINEL_PASSWORD` | No | Sentinel authentication |
| `REDIS_SENTINEL_TLS_ENABLED` | No | Enables Sentinel TLS |

## Storage

| Variable | Required | Description |
| --- | --- | --- |
| `STORAGE_ENDPOINT` | Yes | S3-compatible endpoint |
| `STORAGE_BUCKET` | Yes | Storage bucket |
| `STORAGE_REGION` | No | Defaults to `us-east-1` |
| `STORAGE_ACCESS_KEY_ID` | Yes | Access key |
| `STORAGE_SECRET_ACCESS_KEY` | Yes | Secret key |
| `STORAGE_FORCE_PATH_STYLE` | No | Usually `true` for MinIO, `false` for AWS S3 |
| `STORAGE_PUBLIC_ROUTE_PREFIX` | No | Public proxy route, defaults to `/api/avatar` |
| `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` / `MINIO_DEFAULT_BUCKET` | No | Local MinIO-compatible fallback variables |

## Mail and SMS

| Variable | Required | Description |
| --- | --- | --- |
| `SMTP_HOST` | Yes | SMTP host |
| `SMTP_PORT` | Yes | SMTP port |
| `SMTP_SECURE` | Yes | Whether SMTP uses TLS |
| `SMTP_USER` / `SMTP_PASS` | Depends on provider | SMTP authentication |
| `SMTP_DEFAULT_FROM` | Yes | Default sender |
| `SMS_WEBHOOK_URL` | No | SMS webhook endpoint |
| `SMS_WEBHOOK_TOKEN` | No | SMS webhook token |
| `SMS_DEFAULT_SIGN_NAME` | No | SMS signature name |

## Common Commands

```bash
# Development
pnpm dev

# Build everything
pnpm build

# Type checks
pnpm typecheck

# Format
pnpm format

# Unit and integration tests
pnpm test

# E2E tests
pnpm test:e2e

# Database migrations
pnpm --filter @saas-forge/database db:migrate:dev
pnpm --filter @saas-forge/database db:migrate:prod

# Generate Drizzle migrations
pnpm --filter @saas-forge/database db:generate

# Drizzle Studio
pnpm --filter @saas-forge/database db:studio

# Incremental permission and menu sync
pnpm --filter @saas-forge/database db:seed:permissions
pnpm --filter @saas-forge/database db:seed:menus
```

## Data and Permission Maintenance

Permission definitions live in `packages/contracts/src/**/**.permission.ts` and are registered through `packages/contracts/src/authz/permission.registry.ts`.

After changing permissions:

```bash
pnpm --filter @saas-forge/contracts build
pnpm --filter @saas-forge/database db:seed:permissions
```

System menus live in `packages/database/src/seed/initData.ts`.

After changing menus:

```bash
pnpm --filter @saas-forge/database db:seed:menus
```

If a new menu references a new permission, sync permissions first, then menus.

## Testing

API and Web E2E tests are in `tests/e2e`. They use Testcontainers to start isolated PostgreSQL and Redis containers.

Run all E2E tests:

```bash
pnpm test:e2e
```

Run only Web E2E:

```bash
pnpm test:e2e:web
```

Run Playwright UI mode:

```bash
pnpm e2e:web:ui
```

## Commit Messages

The repository includes a commit template at `.github/commit-template.txt`.

Enable it with:

```bash
git config commit.template .github/commit-template.txt
```

Recommended style:

```text
feat(auth): add password reset flow
fix(access): refresh menu tree after sync
docs(readme): update deployment guide
```
