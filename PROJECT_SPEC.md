# Book Watch — Renewal & Cross-Sell Tracker — Project Spec

## What this is

A multi-tenant SaaS tool for independent insurance agencies. It reads client/policy
data (via CSV import, standing in for an AMS export) and surfaces three views:

1. **Upcoming renewals** — sorted by urgency (days until renewal)
2. **Cross-sell gaps** — e.g. a client has an auto policy but no home policy
3. **Stale clients** — no contact logged in 150+ days

Users can advance a status per policy: `None → Contacted → Quoted → Renewed`.

This is a **read-only overlay** — it never writes back to any AMS or carrier system.
No carrier API integrations. No AMS integrations. Just CSV in, insight out.

The first real tenant is a small independent insurance agency (proof-of-concept for
a client pitch), but **this must be built as a multi-tenant product from day one**,
since the plan is to resell it to additional agencies later. Do not build it as a
single-client tool and plan to retrofit multi-tenancy later — bake it in now.

## Stack

- **Backend**: ASP.NET Core Web API (C#, latest LTS)
- **ORM / DB**: Entity Framework Core + PostgreSQL (Npgsql provider)
- **Frontend**: React + Vite
- **Auth**: ASP.NET Core Identity + JWT
- **CSV parsing**: CsvHelper (backend) — do the parsing/mapping server-side, not client-side
- **Local dev**: Docker Compose (Postgres container)
- **Deploy target**: Railway (both the API and Postgres)

## Architecture

```
book-watch/
├── backend/
│   ├── RenewalTracker.Api/              # Controllers, Program.cs, DI, JWT config
│   ├── RenewalTracker.Domain/           # Entities + business rules, no framework deps
│   ├── RenewalTracker.Infrastructure/   # EF Core DbContext, migrations, CSV import service
│   └── RenewalTracker.Tests/
├── frontend/                             # React + Vite
│   └── src/
│       ├── components/                   # Table, RenewalBar, StatusPill, PolicyTag (port from reference UI)
│       ├── pages/
│       └── api/                          # typed fetch client
├── reference/
│   └── renewal-tracker-poc.jsx           # Visual/UX reference — port these components, don't redesign
└── docker-compose.yml                    # local Postgres
```

## Data model

Every business entity is scoped to a `Tenant`. All queries must filter by tenant —
no exceptions, no shared data leaking across tenants.

```
Tenant
  Id, Name, CreatedAt

User
  Id, TenantId (FK), Email, PasswordHash, Role (Admin | Staff)

Client
  Id, TenantId (FK), Name, LastContactDate

Policy
  Id, ClientId (FK), Type (enum: Auto | Home | Life | Business), RenewalDate

RenewalStatusLog
  Id, PolicyId (FK), Status (None | Contacted | Quoted | Renewed), UpdatedAt, UpdatedByUserId

CrossSellRule
  Id, TenantId (FK), HasPolicyType, MissingPolicyType, Message
  -- e.g. HasPolicyType=Auto, MissingPolicyType=Home, Message="No home policy on file"
  -- rules are DATA, not hardcoded C# logic, so each tenant can have different rules

ImportColumnMapping
  Id, TenantId (FK), SourceColumnName, TargetField
  -- lets each tenant's CSV export use different column headers
```

## Business logic (Domain layer, framework-free, unit-testable)

- **UrgencyCalculator**: given a renewal date, compute days until renewal and an
  urgency bucket (overdue / due-soon ≤30d / upcoming ≤90d / later).
- **CrossSellRuleEngine**: given a client's policy list and the tenant's configured
  `CrossSellRule`s, return the list of applicable gap messages. Do not hardcode
  "auto+no home" logic — evaluate against the tenant's rule rows.
- **StaleClientDetector**: flag clients with `LastContactDate` older than a
  configurable threshold (default 150 days, per-tenant configurable later — hardcode
  150 for now but don't bury the number, make it a named constant).

## CSV import flow

Do NOT assume fixed column headers. Flow should be:

1. User uploads a CSV.
2. Backend parses the header row and returns detected columns to the frontend.
3. Frontend shows a simple mapping UI: "map your columns to: Client Name, Policy
   Types, Renewal Date, Last Contact Date."
4. On confirm, backend saves the mapping (`ImportColumnMapping`) for that tenant so
   future imports from the same source don't need remapping, then imports the rows.

This is the most important scalability feature — it's what makes onboarding a new
agency (with their own AMS export format) fast instead of a one-off custom job.

## API surface (v1)

```
POST   /api/auth/login
GET    /api/clients?view=renewals|crosssell|stale
POST   /api/imports/preview        (upload CSV, get back detected columns)
POST   /api/imports/confirm        (submit column mapping, run the import)
PATCH  /api/policies/{id}/status
GET    /api/cross-sell-rules
POST   /api/cross-sell-rules       (Admin only — add/edit rules for the tenant)
```

All endpoints (except login) require a valid JWT and scope every query to the
authenticated user's `TenantId` — this should be enforced centrally (e.g. a base
controller or query filter), not repeated ad hoc in every handler.

## Frontend

Port the visual design and components from `reference/renewal-tracker-poc.jsx`
rather than redesigning:
- `RenewalBar` (urgency progress bar)
- `StatusPill` / `StatusCycler`
- `PolicyTag`
- Tab layout (Renewals / Cross-sell / Stale), stat cards, table styling
- Color/type system: navy `#16233D`, paper `#F7F5F0`, amber `#B7791F`, teal
  `#2A6F6F`, brick `#B4463E`; Fraunces for display type, Inter for body/data

Replace the artifact's local React state and mock data with real API calls to the
backend. Add a login screen (email/password → JWT stored client-side) as the first
screen.

## Explicitly out of scope for this build

- No AMS or carrier API integrations
- No billing/subscription system (manual invoicing for now)
- No white-label/per-tenant branding UI (keep it in mind structurally, e.g. a theme
  object rather than hardcoded colors scattered everywhere, but don't build the
  admin UI for it yet)
- No email/SMS sending (a later feature — the renewal digest email mentioned in
  planning is not part of this build)

## First milestone

Get this running locally end-to-end for a single seeded tenant with sample data
matching what's in `reference/renewal-tracker-poc.jsx`, with working login, all
three dashboard views, status updates persisting to Postgres, and CSV import with
column mapping. Deployment to Railway comes after that works locally.
