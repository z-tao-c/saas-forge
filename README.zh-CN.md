# SaaS Forge

**语言**: [English](README.md) | 中文

## 目录

- [项目概要](#项目概要)
- [项目特色](#项目特色)
- [界面预览](#界面预览)
- [技术栈](#技术栈)
- [目录结构](#目录结构)
- [环境要求](#环境要求)
- [本地开发](#本地开发)
- [部署步骤](#部署步骤)
- [环境变量](#环境变量)
- [常用命令](#常用命令)
- [数据和权限维护](#数据和权限维护)
- [测试](#测试)
- [提交信息](#提交信息)
- [English](README.md)

## 项目概要

SaaS Forge 是一个面向中后台和 SaaS 产品的 TypeScript 全栈启动模板。项目以 monorepo 组织，内置认证、用户管理、RBAC、权限驱动菜单、审计日志、文件存储、缓存、数据库迁移和端到端测试。

它的目标很直接：让你从一套可运行的 SaaS 基础工程开始，而不是每个项目都重复搭建平台基础能力。

## 项目特色

- **完整认证链路**：基于 Better Auth，支持邮箱密码登录、手机号 OTP、密码重置、第三方登录扩展和会话管理。
- **RBAC 权限体系**：支持用户、角色、权限、角色授权、用户分配角色、超级管理员保护和权限快照。
- **权限驱动菜单**：菜单树存储在数据库中，前端会按当前用户权限自动过滤。
- **审计日志**：记录认证和后台操作链路，支持分页、筛选和详情查看。
- **灵活缓存层**：支持本地 LRU、Redis 和 Multi-level cache，可用于菜单树、权限快照和 Better Auth secondary storage。
- **清晰工程边界**：API、Web、Contracts、Database、Shared 分包，DTO、schema、permission code 统一维护。
- **部署友好流程**：内置 Drizzle 迁移、增量权限同步、增量菜单同步、Docker Compose 开发依赖和 Playwright E2E 测试。

## 界面预览

### 个人资料与账号安全

![个人资料与账号安全](docs/screenshots/profile.png)

### 用户管理

![用户管理](docs/screenshots/user-management.png)

### 角色管理

![角色管理](docs/screenshots/role-management.png)

### 审计日志

![审计日志](docs/screenshots/audit-logs.png)

## 技术栈

| 模块 | 技术 |
| --- | --- |
| Monorepo | pnpm workspace, Turborepo |
| Web | Next.js 15, React 19, Tailwind CSS, next-intl, React Query |
| API | NestJS 11, Better Auth, Drizzle ORM |
| Database | PostgreSQL, Drizzle Kit |
| Cache | LRU cache, Redis, Multi-level cache |
| Storage | S3-compatible storage, MinIO |
| Notifications | SMTP mail, SMS webhook provider |
| Tests | Jest, Playwright, Testcontainers |

## 目录结构

```text
saas-forge/
  api/                         NestJS API 服务
  web/                         Next.js Web 应用
  packages/
    contracts/                 共享 DTO、schema、权限定义和常量
    database/                  Drizzle schema、migration、seed、同步脚本
    shared/                    共享运行时工具
  tests/                       Playwright E2E 测试
  deploy/dev/docker/           本地 Postgres、Redis、Mailpit、MinIO
  tooling/                     测试和构建配置
```

## 环境要求

- Node.js 22+
- pnpm 10.33.0+
- Docker 或 Docker Desktop
- PostgreSQL 16+
- Redis 7+，当 `CACHE_TYPE=redis` 或 `CACHE_TYPE=multi-level` 时需要
- S3 兼容对象存储，例如 MinIO、AWS S3、Cloudflare R2
- SMTP 服务，用于验证码和密码重置邮件

## 本地开发

安装依赖：

```bash
pnpm install
```

启动本地基础服务：

```bash
docker compose -f deploy/dev/docker/docker-compose.yml up -d
```

执行数据库迁移：

```bash
pnpm --filter @saas-forge/database db:migrate:dev
```

初始化开发数据。该命令会清空业务表，不能用于生产数据：

```bash
NODE_ENV=development pnpm --filter @saas-forge/database exec tsx src/seed/seed.ts
```

启动 API 和 Web：

```bash
pnpm dev
```

默认本地服务地址：

- Web: `http://localhost:3000`
- API: `http://localhost:4000`
- Mailpit: `http://localhost:8025`
- MinIO Console: `http://localhost:9001`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

本地配置来自 `.env.development`。如果修改了 contracts 包导出的内容，运行依赖包之前先构建：

```bash
pnpm --filter @saas-forge/contracts build
```

## 部署步骤

项目可以作为两个服务部署：API 和 Web。下面流程适用于普通服务器、容器平台和大多数 PaaS。

## 1. 准备基础服务

生产环境需要：

- PostgreSQL 数据库
- Redis，生产环境推荐开启，用于缓存和 Better Auth secondary storage
- S3 兼容对象存储，并创建头像 bucket
- SMTP 邮件服务
- 可选 SMS webhook 服务

不要在生产环境复用开发环境密码、OAuth secret 或 MinIO 默认密钥。

## 2. 配置 API 环境变量

API 可以读取 `.env.production`，也可以由部署平台注入环境变量。

最小生产配置示例：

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

## 3. 配置 Web 环境变量

Web 服务需要知道 API 地址：

```bash
NODE_ENV=production
API_BASE_URL=https://api.example.com
NEXT_PUBLIC_AUTH_URL=https://api.example.com
```

`API_BASE_URL` 用于 Next.js rewrite，让浏览器访问 `/api/*` 时转发到 API 服务。`NEXT_PUBLIC_AUTH_URL` 用于浏览器侧 auth client。

## 4. 构建

在 CI 或部署机器执行：

```bash
pnpm install --frozen-lockfile
pnpm build
```

也可以按服务构建：

```bash
pnpm --filter @saas-forge/contracts build
pnpm --filter @saas-forge/shared build
pnpm --filter @saas-forge/database build
pnpm --filter @saas-forge/api build
pnpm --filter @saas-forge/web build
```

## 5. 执行数据库迁移

生产环境执行：

```bash
NODE_ENV=production pnpm --filter @saas-forge/database db:migrate:prod
```

迁移文件位于 `packages/database/drizzle`。不要在生产环境运行 `src/seed/seed.ts`，它是开发环境清库初始化脚本，并且会拒绝在 `NODE_ENV=production` 下运行。

## 6. 同步权限和菜单

权限和系统菜单都是代码驱动的数据。首次部署、修改权限定义或系统菜单后，执行：

```bash
NODE_ENV=production pnpm --filter @saas-forge/database db:seed:permissions
NODE_ENV=production pnpm --filter @saas-forge/database db:seed:menus
```

`db:seed:permissions` 会增量插入或更新权限，不会删除角色已有权限绑定。

`db:seed:menus` 会增量同步系统菜单：插入新增菜单、更新变化菜单、删除已经不在 `packages/database/src/seed/initData.ts` 中的系统菜单。它依赖权限表，所以先同步权限，再同步菜单。

如果 API 使用 Redis 缓存，菜单树可能仍然被缓存。逻辑 key 是 `menu:tree:all`。如果配置 `REDIS_KEY_PREFIX=saas:`，实际 Redis key 是 `saas:menu:tree:all`。

同步菜单后可以删除该 Redis key、重启 API，或等待 TTL 过期。如果 `CACHE_TYPE=lru`，缓存位于 API 进程内存中，外部脚本无法清理，只能重启 API 或等待 TTL。

## 7. 启动服务

启动 API：

```bash
pnpm --filter @saas-forge/api start
```

启动 Web：

```bash
pnpm --filter @saas-forge/web start
```

推荐生产路由：

- `https://app.example.com` -> Web
- `https://api.example.com` -> API
- Web 的 `API_BASE_URL` 指向 API 公网地址
- API 的 `TRUSTED_ORIGINS` 包含 Web 公网地址

## 环境变量

## 通用

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `NODE_ENV` | 是 | `development`、`production` 或 `test` |
| `PORT` | API | API 监听端口，通常为 `4000` |
| `LOG_LEVEL` | 否 | 日志级别，默认 `info` |

## 数据库

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 是 | PostgreSQL 连接字符串，API、迁移和 seed 脚本都会使用 |

## Web

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `API_BASE_URL` | 是 | Next.js rewrite 使用的 API origin |
| `NEXT_PUBLIC_AUTH_URL` | 是 | 浏览器 auth client 使用的 API origin |

## 认证

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `BETTER_AUTH_URL` | 是 | Better Auth 对外 API origin，例如 `https://api.example.com` |
| `TRUSTED_ORIGINS` | 是 | 允许访问的前端 origin，多个值用逗号分隔 |
| `BETTER_AUTH_USE_SECONDARY_STORAGE` | 推荐 | 设置为 `true` 后使用系统缓存作为 Better Auth secondary storage |
| `AUTH_SECONDARY_STORAGE_PREFIX` | 否 | Better Auth secondary storage key 前缀 |
| `AUTH_PHONE_EMAIL_DOMAIN` | 否 | 手机号用户临时邮箱域名，通常为 `phone.local` |
| `AUTH_ERROR_URL` | 否 | Better Auth 错误跳转地址 |
| `FRONTEND_ORIGIN` / `WEB_ORIGIN` | 否 | 认证错误跳转 fallback origin |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | 否 | Google OAuth |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | 否 | GitHub OAuth |
| `WECHAT_CLIENT_ID` / `WECHAT_CLIENT_SECRET` | 否 | WeChat OAuth |
| `WECHAT_LANG` | 否 | WeChat 登录语言 |

## OTP 和限流

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `BETTER_AUTH_SMS_OTP_LENGTH` | 否 | 短信 OTP 长度，默认 `6` |
| `BETTER_AUTH_SMS_OTP_EXPIRES_IN` | 否 | 短信 OTP 过期秒数，默认 `300` |
| `BETTER_AUTH_SMS_OTP_ALLOWED_ATTEMPTS` | 否 | 短信 OTP 最大尝试次数，默认 `3` |
| `BETTER_AUTH_EMAIL_OTP_LENGTH` | 否 | 邮件 OTP 长度，默认 `6` |
| `BETTER_AUTH_EMAIL_OTP_EXPIRES_IN` | 否 | 邮件 OTP 过期秒数，默认 `300` |
| `BETTER_AUTH_EMAIL_OTP_ALLOWED_ATTEMPTS` | 否 | 邮件 OTP 最大尝试次数，默认 `3` |
| `BETTER_AUTH_EMAIL_OTP_RATE_LIMIT_WINDOW` | 否 | 邮件 OTP 限流窗口秒数，默认 `60` |
| `BETTER_AUTH_EMAIL_OTP_RATE_LIMIT_MAX` | 否 | 每个窗口最大邮件 OTP 请求次数，默认 `3` |

## 缓存和 Redis

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `CACHE_TYPE` | 是 | `lru`、`redis` 或 `multi-level` |
| `CACHE_TTL` | 否 | 默认缓存 TTL，单位秒 |
| `CACHE_NULL_TTL` | 否 | 空值缓存 TTL，单位秒 |
| `CACHE_LRU_MAX` | 本地缓存推荐 | LRU 最大条目数 |
| `CACHE_LRU_TTL` | 本地缓存推荐 | LRU TTL，单位秒 |
| `CACHE_L1_MAX` | multi-level 推荐 | L1 本地缓存最大条目数 |
| `CACHE_L1_TTL` | multi-level 推荐 | L1 本地缓存 TTL，单位秒 |
| `CACHE_BACKFILL_TTL` | 否 | 从 L2 回填 L1 时使用的 TTL |
| `REDIS_MODE` | Redis 必填 | `standalone`、`cluster` 或 `sentinel` |
| `REDIS_URL` | standalone 可选 | Redis URL，存在时优先使用 |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_DB` | standalone 可选 | 不使用 `REDIS_URL` 时的 standalone Redis 配置 |
| `REDIS_USERNAME` / `REDIS_PASSWORD` | 取决于 Redis | Redis 认证 |
| `REDIS_KEY_PREFIX` | 否 | Redis key 前缀，例如 `saas:` |
| `REDIS_CLUSTER_NODES` | cluster 必填 | 逗号分隔的 `host:port` 列表 |
| `REDIS_SENTINEL_MASTER_NAME` | sentinel 必填 | Sentinel master name |
| `REDIS_SENTINELS` | sentinel 必填 | 逗号分隔的 sentinel `host:port` 列表 |
| `REDIS_TLS_ENABLED` | 否 | 是否启用 Redis TLS |
| `REDIS_SENTINEL_USERNAME` / `REDIS_SENTINEL_PASSWORD` | 否 | Sentinel 认证 |
| `REDIS_SENTINEL_TLS_ENABLED` | 否 | 是否启用 Sentinel TLS |

## 文件存储

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `STORAGE_ENDPOINT` | 是 | S3 兼容 endpoint |
| `STORAGE_BUCKET` | 是 | 存储 bucket |
| `STORAGE_REGION` | 否 | 默认 `us-east-1` |
| `STORAGE_ACCESS_KEY_ID` | 是 | Access key |
| `STORAGE_SECRET_ACCESS_KEY` | 是 | Secret key |
| `STORAGE_FORCE_PATH_STYLE` | 否 | MinIO 通常为 `true`，AWS S3 通常为 `false` |
| `STORAGE_PUBLIC_ROUTE_PREFIX` | 否 | 公开代理路径，默认 `/api/avatar` |
| `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` / `MINIO_DEFAULT_BUCKET` | 否 | 本地 MinIO 兼容 fallback 变量 |

## 邮件和短信

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `SMTP_HOST` | 是 | SMTP host |
| `SMTP_PORT` | 是 | SMTP port |
| `SMTP_SECURE` | 是 | SMTP 是否使用 TLS |
| `SMTP_USER` / `SMTP_PASS` | 取决于服务商 | SMTP 认证 |
| `SMTP_DEFAULT_FROM` | 是 | 默认发件人 |
| `SMS_WEBHOOK_URL` | 否 | 短信 webhook 地址 |
| `SMS_WEBHOOK_TOKEN` | 否 | 短信 webhook token |
| `SMS_DEFAULT_SIGN_NAME` | 否 | 短信签名 |

## 常用命令

```bash
# 开发
pnpm dev

# 构建全部包和应用
pnpm build

# 类型检查
pnpm typecheck

# 格式化
pnpm format

# 单元和集成测试
pnpm test

# E2E 测试
pnpm test:e2e

# 数据库迁移
pnpm --filter @saas-forge/database db:migrate:dev
pnpm --filter @saas-forge/database db:migrate:prod

# 生成 Drizzle migration
pnpm --filter @saas-forge/database db:generate

# Drizzle Studio
pnpm --filter @saas-forge/database db:studio

# 增量同步权限和菜单
pnpm --filter @saas-forge/database db:seed:permissions
pnpm --filter @saas-forge/database db:seed:menus
```

## 数据和权限维护

权限定义位于 `packages/contracts/src/**/**.permission.ts`，并通过 `packages/contracts/src/authz/permission.registry.ts` 注册。

修改权限后：

```bash
pnpm --filter @saas-forge/contracts build
pnpm --filter @saas-forge/database db:seed:permissions
```

系统菜单位于 `packages/database/src/seed/initData.ts`。

修改菜单后：

```bash
pnpm --filter @saas-forge/database db:seed:menus
```

如果新菜单引用了新权限，先同步权限，再同步菜单。

## 测试

API 和 Web E2E 测试位于 `tests/e2e`，使用 Testcontainers 启动隔离的 PostgreSQL 和 Redis 容器。

运行全部 E2E：

```bash
pnpm test:e2e
```

只运行 Web E2E：

```bash
pnpm test:e2e:web
```

运行 Playwright UI 模式：

```bash
pnpm e2e:web:ui
```

## 提交信息

仓库包含提交模板 `.github/commit-template.txt`。

启用模板：

```bash
git config commit.template .github/commit-template.txt
```

推荐风格：

```text
feat(auth): add password reset flow
fix(access): refresh menu tree after sync
docs(readme): update deployment guide
```
