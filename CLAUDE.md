# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

PolicyFlow is an insurance quote → payment → policy-issuance platform built as Node/TypeScript microservices plus a Next.js frontend. Each service is an **independent npm project** (its own `package.json`, `package-lock.json`, `tsconfig.json`, `node_modules`). There is no root package, no workspace tooling, and no test suite or service-level linter.

Many code comments and log messages are in Turkish; keep that style consistent when editing nearby code.

## Commands

Everything normally runs through Docker Compose from the repo root:

```bash
docker network create policyflow-network   # once; compose declares it as external
docker compose up --build                  # all services
docker compose up --build policy-service   # a single service
docker compose logs -f policy-service
```

PostgreSQL (`policyflow-postgres`), RabbitMQ (`policyflow-rabbitmq`, vhost `policyflow`) and Kafka (`policyflow-kafka:9092`) are **not** defined in `compose.yaml`; they are expected to already be running on the external `policyflow-network`.

Per service (`api-gateway/`, `services/<name>/`):

```bash
npm run dev     # tsx watch src/index.ts
npm run build   # tsc -p tsconfig.json  (use this as the type-check)
npm start       # node dist/index.js
```

Frontend (`frontend/`): `npm run dev`, `npm run build`, `npm run lint` (`eslint .`). Compose runs it with `--webpack`.

One-off scripts:

```bash
# services/policy-service — run pending TypeORM migrations manually
npx tsx src/scripts/run-migrations.ts
# services/integration-service — move messages from a DLQ back to its main queue
npx tsx src/scripts/redrive-dlq.ts <sms|email|crm>
```

Env: each service reads `.env` via `dotenv` (gitignored; see `services/*/.env.example`). `integration-service` and `analytics-service` require a `.env` file to exist for compose (`env_file`). Missing required vars throw at startup.

## Ports (host → container 3000)

frontend 3001 · customer 3002 · product 3003 · proposal 3004 · policy 3005 · api-gateway 3006 · analytics 3007 · integration-service has no HTTP port.

The frontend calls the gateway through `NEXT_PUBLIC_API_URL` (falls back to `http://localhost:3000`, which is not the gateway's host port). The gateway's CORS only allows `http://localhost:3001`.

## Architecture

**API Gateway** (`api-gateway/src/index.ts`) is a thin `http-proxy-middleware` router: `/api/customers|products|proposals|policies|analytics` → the `*_SERVICE_URL` env targets. Adding a service means adding an entry there and an env var.

**Synchronous calls**: `proposal-service` and `policy-service` call `customer-service` and `product-service` over HTTP via `src/clients/` (`requestService` in `service-client.ts`). Fetch failures map to `ServiceClientError` 503; non-success responses are passed through with the downstream status/code. `proposal-service` is stateless (no DB).

**Service layout** (consistent across services): `routes → controllers → services → repositories → entities` (TypeORM, Postgres, `synchronize: false`), with `config/env.ts` for validated env, `infrastructure/` for DB/broker clients, and `dto/`, `enums/`. Services throw a `<Name>ServiceError(statusCode, code, message)` that the global error handler in `index.ts` turns into the response shape used everywhere:

```json
{ "success": true, "data": ... }
{ "success": false, "error": { "code": "...", "message": "..." } }
```

All services are ESM (`"type": "module"`): relative imports must use the `.js` extension even in `.ts` files.

**API contract**: `docs/openapi.yaml` (OpenAPI 3.0) documents every HTTP endpoint through the gateway, plus the `policy.issued` event schema. The gateway serves it as Swagger UI at http://localhost:3006/docs (raw JSON at `/docs/openapi.json`; `api-gateway/src/docs.ts`). Compose mounts `./docs` into the gateway at `/openapi` (`OPENAPI_SPEC_PATH`), and the file is re-read on every request. Update it whenever a route, DTO, entity field or error code changes. Validate with `npx @redocly/cli lint docs/openapi.yaml --skip-rule no-server-example.com --skip-rule info-license`.

**Migrations**: TypeORM migrations are registered **explicitly** by class in each service's `infrastructure/data-source.ts` (not by glob), each service uses its own migrations table (e.g. `policy_service_migrations`), and `policy-service`/`analytics-service` run pending migrations on startup in `connectDatabase()`. A new migration file does nothing until it's added to that array.

### Policy issuance event flow (transactional outbox, dual fan-out)

1. `POST /api/policies/issue` → `PolicyService.issuePolicy` validates the mock payment (`threeDSecureStatus: FAILED` → 402), checks customer and product via HTTP, then `PolicyRepository.createWithOutbox` saves the policy **and two `outbox_events` rows** (destination `RABBITMQ` and `KAFKA`, same payload) in a single transaction.
2. Two polling workers in `policy-service/src/workers/` (5s interval, batch 10) publish pending rows for their destination, mark them `PUBLISHED`, and on failure record `lastError`/`attempts` and stop the batch. Both are stopped gracefully on SIGINT/SIGTERM before the publishers and DB close.
3. **RabbitMQ path** → `integration-service`: topic exchange `policyflow.events`, routing key `policy.issued`, fanned out to `integration.{sms,email,crm}.queue`. `consumers/consumer.utils.ts` holds the shared retry logic: prefetch 1, manual ack, max 3 attempts via TTL retry queues (`policyflow.retry`, 5s then 10s, dead-lettered back to the main queue) and then `policyflow.dlx` → `integration.*.dlq`. Retry/DLQ publishes use a confirm channel, and the original message is acked only after the broker confirms. The topology is declared in `infrastructure/rabbitmq/topology.ts`. Queue names are also hard-coded in `scripts/redrive-dlq.ts`, so update both together.
4. **Kafka path** → `analytics-service`: topic `policy.issued`, consumer group `analytics-service-group`, `autoCommit: false` (the offset is committed only after the DB write). Idempotency relies on the outbox row id being sent as the `eventId` header and inserted with `orIgnore()` on a unique `eventId`. The analytics API (`GET /api/analytics/issue` and `/issue/summary`) serves filtered lists and summaries by period (`1d|7d|30d`) and product type.

The `policy.issued` payload is built in `PolicyService.issuePolicy` and parsed independently in `integration-service/src/types/policy-issued-event.ts` and `analytics-service/src/services/issue-analytics.service.ts`. Change all three together.

## Frontend

`frontend/` is built on the TailAdmin Pro template (Next.js 16 App Router, React 19, Tailwind v4, next-intl). **Read `frontend/AGENTS.md` before frontend work.** It covers the backend connection (gateway URL, CORS, endpoints), the insurance purchase flow and its `sessionStorage` keys, known rule violations in the existing insurance code, and the component, i18n, styling and Next.js-version rules.

The frontend is stock TailAdmin template code except for the custom PolicyFlow pages: the insurance purchase flow under `src/app/[locale]/(admin)/(main)/insurance-products/` (components in `src/components/insurance/`) and the Issue Analytics page under `(main)/analytics/issue-analytics/` (components in `src/components/analytics/issue-analytics/`). Supporting pieces are `src/lib/api-client.ts`, the `policyFlow.*` messages in `en.json` and the sidebar menu entries. Everything else is template code: reuse it as a library and don't refactor it unless asked.
