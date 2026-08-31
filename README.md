# Workflow Automation Engine (n8n Clone)

A full-stack workflow automation platform built with TypeScript, Next.js, Node.js, PostgreSQL, Redis, and Cloudflare R2. Designed for scalable visual workflow execution, featuring a robust observability stack (Prometheus, Grafana, Loki) and an automated CI/CD pipeline.

## Overview

This repository contains a full-stack web application for visual workflow management and execution. Users can build Directed Acyclic Graphs (DAGs) of execution nodes using an interactive flow canvas, configure trigger and action parameters, and execute workflow pipelines in real time.

The architecture emphasizes production-grade engineering practices: strong end-to-end typing, microservices-style observability, distributed caching, rate limiting, and automated deployment checks.

## Architecture

```text
+-------------------------------------------------------------------+
|                           Client Tier                             |
|       Next.js 14 App Router / React 18 / @xyflow/react            |
|       Zustand (Global State) / React Query (Server State)         |
+-------------------------------------------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                           Backend API                             |
|       Node.js / Express (TypeScript ESM)                          |
|       Middleware: CORS, Rate Limiting, Prom-Client Metrics        |
+-------------------------------------------------------------------+
         |                        |                       |
         v                        v                       v
+------------------+    +------------------+    +------------------+
|    Database      |    |   Cache Tier     |    |   Cloud Storage  |
| PostgreSQL 16    |    |   Redis 7        |    | Cloudflare R2    |
| Prisma ORM       |    | Cache-Aside      |    | (AWS SDK v3 S3)  |
+------------------+    +------------------+    +------------------+

---------------------------------------------------------------------
                          Observability Tier                         
   Prometheus (Scraper) -> Grafana (Dashboards)                      
   Promtail (Log Shipping) -> Loki (Log Aggregation)                 
---------------------------------------------------------------------
```

## Key Features

### Visual Workflow Engine
- Interactive DAG node-based canvas built with `@xyflow/react`.
- Custom node types supporting triggers, actions, and conditional branches.
- Type-safe form validation using `react-hook-form` paired with `zod`.
- Unified state management separating UI interactions (Zustand) from asynchronous API data fetching (React Query).

### Core Services & Caching
- RESTful API endpoints for authentication, workflows, executions, credentials, and user management.
- Redis-backed cache-aside pattern to minimize database query load for frequent workflow reads.
- Sliding-window rate limiting middleware to protect endpoints from high-frequency traffic.
- S3-compatible cloud storage client targeting Cloudflare R2 for secure file uploads and pre-signed URL generation.

### Observability & Infrastructure
- Metrics instrumentation exporting Express request durations, response status counters, and system metrics via `prom-client` on `/metrics`.
- Docker Compose environment orchestrating PostgreSQL 16, Redis 7, Prometheus, Grafana, Loki, and Promtail.
- Centralized log aggregation capturing container stdout/stderr streams via Promtail and shipping to Loki for querying in Grafana.

### CI/CD & Automated Testing
- GitHub Actions pipeline automating dependency installation (`npm ci`), cross-package type checks (`tsc --noEmit`), Jest unit/integration tests, and production build validation.
- Pre-commit hooks configured via Husky and lint-staged for static code analysis.

## Tech Stack

| Component | Technology | Description |
| --- | --- | --- |
| Frontend | Next.js 14, React 18, TypeScript | App Router, SSR, dynamic component rendering |
| Flow Canvas | @xyflow/react | Interactive node execution graphs |
| State & Forms | Zustand, React Query, React Hook Form | State separation, server synchronization, form validation |
| Styling | TailwindCSS | Utility-first responsive design |
| Backend | Node.js, Express, TypeScript | Modular controller-service architecture |
| Database | PostgreSQL 16, Prisma ORM | Relational schema management, type-safe queries |
| Caching | Redis 7 | Distributed cache-aside pattern and rate limiting |
| Object Storage | Cloudflare R2 (AWS SDK v3) | Scalable file storage and pre-signed access URLs |
| Observability | Prometheus, Grafana, Loki, Promtail | Metrics collection, dashboarding, and log shipping |
| Testing | Jest, React Testing Library | Unit and integration test coverage |
| DevOps | Docker, Docker Compose, GitHub Actions | Containerization and automated integration pipelines |

## Repository Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions CI workflow definition
├── backend/
│   ├── src/
│   │   ├── controllers/       # HTTP request handlers
│   │   ├── errors/            # Custom application error classes
│   │   ├── middlewares/       # Rate limiting, auth, error handling, metrics
│   │   ├── routes/            # Express router definitions
│   │   ├── services/          # Business logic and execution engine
│   │   └── utils/             # Redis, R2 S3, and database helpers
│   ├── prisma/                # Database schema and migration scripts
│   ├── docker-compose.yml     # Infrastructure stack configuration
│   ├── prometheus.yml         # Prometheus scraping target rules
│   ├── loki-config.yml        # Loki storage and retention policy
│   └── promtail-config.yml    # Promtail container log scraping rules
├── frontend/
│   ├── src/
│   │   ├── app/               # Next.js App Router pages and layouts
│   │   ├── canvas/            # React Flow canvas components and nodes
│   │   ├── components/        # Reusable UI component library
│   │   ├── store/             # Zustand state management slices
│   │   └── api/               # React Query hooks and HTTP clients
└── package.json               # Root workspace scripts and dependencies
```

## Getting Started

### Prerequisites
- Node.js (v20.x or higher)
- Docker and Docker Compose
- npm (v10.x or higher)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/AbyssLinTU/my-n8n.git
cd my-n8n
```

2. Install all dependencies across workspace packages:
```bash
npm run install:all
```

3. Configure environment variables for the backend:
```bash
cp backend/.env.example backend/.env
```

Ensure environment values match your setup:
```env
PORT=4000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/mydb?schema=public"
REDIS_URL="redis://localhost:6379"
```

4. Start infrastructure services (PostgreSQL, Redis, Prometheus, Grafana, Loki, Promtail):
```bash
docker-compose up -d
```

5. Push database schema migrations via Prisma:
```bash
cd backend && npm run db:push && cd ..
```

6. Launch frontend and backend development servers concurrently:
```bash
npm run dev
```

Application endpoints:
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001 (Default credentials: admin / admin)

## Testing and Quality Assurance

Execute type checking and unit test suites across all packages:

```bash
# Type check TypeScript without emitting files
cd frontend && npx tsc --noEmit
cd ../backend && npx tsc --noEmit

# Run unit and integration tests
npm --prefix frontend test -- --watchAll=false
npm --prefix backend test -- --watchAll=false
```

## License

MIT
