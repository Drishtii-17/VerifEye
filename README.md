# VERIFEYE — Website Security & Web Transparency Platform

[![Platform](https://img.shields.io/badge/Platform-Chrome%20MV3%20%7C%20Web%20Dashboard%20%7C%20REST%20API-2563EB.svg)](#system-architecture)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7+-3178C6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB.svg)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22%20LTS-339933.svg)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL%20Mode-003B57.svg)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-Proprietary-DC2626.svg)](#license)

## WebSite - https://verifeye.ayushman-misra.tech/

> **VERIFEYE** is a full-stack website security and consumer transparency platform built as a TypeScript monorepo. It combines a **Chromium Browser Extension (Manifest V3)**, a **React 19 + Tailwind CSS Web Dashboard**, and an **Express + SQLite (WAL) API** powered by **13 modular security & dark-pattern detectors**, **multi-provider threat intelligence**, and an **explainable risk-scoring engine**.

---

## Table of Contents

- [Key Capabilities](#key-capabilities)
- [System Architecture](#system-architecture)
- [Detection & Threat Intelligence](#detection--threat-intelligence)
- [Risk Scoring Engine](#risk-scoring-engine)
- [Monorepo Structure](#monorepo-structure)
- [Getting Started](#getting-started)
- [Browser Extension Setup](#browser-extension-setup)
- [Environment Configuration](#environment-configuration)
- [API Overview](#api-overview)
- [Admin Control Center](#admin-control-center)
- [Testing & Diagnostics](#testing--diagnostics)
- [Documentation](#documentation)
- [License](#license)

---

## Key Capabilities

- **13 Modular Security & Deception Detectors** — Inspects phishing indicators, redirects, clickjacking, script injection, supply-chain dependencies, suspicious network transmissions, clipboard/tabnabbing hijacks, bot/crawler manipulation, dark patterns, fake download ads, bait-and-switch pricing, typosquatting/homographs, and passive security headers.
- **Multi-Provider Threat Intelligence** — Correlates live signals from Google Safe Browsing v4, URLhaus, OpenPhish, AlienVault OTX, NVD CVE API 2.0, CISA KEV, crt.sh, and OSV.dev with server-side caching and graceful fallback.
- **Explainable Risk Scoring (`v2.1.0`)** — Separates active threat risk (`0–100`) from technical hardening posture (`0–100`), applies evidence-provenance validation and indicator-level correlation damping, and maps findings to transparent verdicts.
- **Chromium MV3 Extension** — Runs in-page DOM telemetry via content scripts, syncs with user accounts (or guest allowance), supports Light/Dark/System themes, and surfaces real-time verdicts directly in the toolbar popup.
- **Web Dashboard & Public Site** — Includes a landing page, scan explorer, detailed evidence inspector, risk analytics charts, continuous watchlist monitoring, API key management (with TOTP 2FA), billing & credit ledger, and exportable reports.
- **Guest Scanning & Account Linking** — Supports anonymous guest scans via freemium allowances (`X-Guest-Id`), seamless account upgrades, and secure browser-extension account linking.
- **Hardened Security & Governance** — Anti-SSRF guard for scan targets, bcryptjs password hashing, JWT + HttpOnly cookies, email OTP verification, TOTP 2FA for API keys, CSV/Excel formula-injection sanitization, RFC 7807 error responses, and an obfuscated Admin Control Center with full audit logging.

---

## System Architecture

```mermaid
graph TD
    subgraph Clients["Client Surfaces"]
        EXT["Chromium MV3 Extension<br/>(Popup + Service Worker + Content Script)"]
        WEB["React 19 Web Dashboard<br/>(Vite + Tailwind CSS + 3-Mode Theme)"]
    end

    subgraph Backend["@verifeye/api — Express REST API (Port 4000)"]
        API["REST Routes & Auth<br/>(JWT, HttpOnly Cookies, OTP, API Keys, 2FA)"]
        SSRF["Anti-SSRF Guard & Redirect Resolver"]
        ORCH["Scan Orchestrator & Guest/Allowance Service"]
        LEDGER["ACID Credit Ledger<br/>(Atomic Reserve & Settlement)"]
        MON["Monitoring & Report Exporter"]
        ADMIN["Admin Governance & Audit Service"]
    end

    subgraph Engine["Core Analysis Packages"]
        RULES["@verifeye/detection-rules<br/>(13 Detectors + Threat Intel Coordinator)"]
        RISK["@verifeye/risk-engine<br/>(v2.1.0 Scoring, Damping & Overrides)"]
        TYPES["@verifeye/shared-contracts<br/>(Shared DTOs, Findings & Types)"]
    end

    subgraph Intel["External Threat & Vulnerability Feeds"]
        FEEDS["Google Safe Browsing v4 • URLhaus • OpenPhish<br/>AlienVault OTX • NVD CVE • CISA KEV • crt.sh • OSV.dev"]
    end

    subgraph Storage["Persistence"]
        DB[("SQLite (WAL Mode)<br/>data/verifeye.db")]
    end

    EXT -->|Bearer / X-Guest-Id + DOM Telemetry| API
    WEB -->|Cookies / REST| API
    API --> SSRF
    API --> ORCH
    API --> LEDGER
    API --> MON
    API --> ADMIN
    ORCH --> RULES
    RULES --> FEEDS
    ORCH --> RISK
    RULES --> TYPES
    RISK --> TYPES
    ORCH --> DB
    LEDGER --> DB
    MON --> DB
    ADMIN --> DB
```

---

## Detection & Threat Intelligence

### 13 Detectors (`packages/detection-rules/src/detectors`)

| Detector | Focus |
| --- | --- |
| `phishing-reputation.ts` | Reputation lookups and credential-harvesting/brand-mismatch signals |
| `typosquatting-homograph.ts` | Punycode/IDN homograph attacks and lookalike domain squatting |
| `redirect-intelligence.ts` | Redirect chains, cross-origin hops, and cloaked navigation |
| `technical-checks.ts` | HTTPS/transport security, HSTS, CSP, `X-Content-Type-Options`, Referrer-Policy, mixed content |
| `dark-patterns.ts` | Artificial urgency, countdown timers, hidden terms, and manipulative UI cues |
| `suspicious-ads.ts` | Deceptive download buttons, malvertising links, and ad cloaking |
| `bait-and-switch.ts` | Landing-to-checkout domain mismatches, price discrepancies, and altered terms |
| `bot-crawler-intelligence.ts` | Automated crawler, scraping, and bot-evasion signals |
| `clickjacking-redressing.ts` | Framing vulnerabilities, UI redressing, and overlay hijacks |
| `input-clipboard-tabnabbing.ts` | Clipboard hijacking, risky input capture, and reverse tabnabbing |
| `script-injection-analysis.ts` | Suspicious inline scripts, obfuscation, and injection patterns |
| `suspicious-network-transmission.ts` | Anomalous outbound data/credential transmission endpoints |
| `supply-chain-dependencies.ts` | Third-party script/dependency exposure and known vulnerabilities |

### Threat Intelligence Providers (`packages/detection-rules/src/threat-intel`)

| Provider | Purpose | API Key Required? |
| --- | --- | --- |
| **Google Safe Browsing v4** | Malware and social-engineering URL lookups | Yes (`GOOGLE_SAFE_BROWSING_API_KEY`) |
| **URLhaus (abuse.ch)** | Active malware distribution URLs | Optional (`URLHAUS_AUTH_KEY`) |
| **OpenPhish** | Community active phishing feed (server-cached) | No |
| **AlienVault OTX** | Threat indicator and pulse correlation | Yes (`OTX_API_KEY`) |
| **NVD (CVE API 2.0)** | Vulnerability metadata lookups | Optional (`NVD_API_KEY`, raises rate limits) |
| **CISA KEV** | Known Exploited Vulnerabilities catalog (cached daily) | No |
| **crt.sh** | Certificate Transparency subdomain discovery | No |
| **OSV.dev** | Open-source vulnerability database lookups | No |

---

## Risk Scoring Engine

Implemented in [`packages/risk-engine/src/index.ts`](packages/risk-engine/src/index.ts) (`SCORING_MODEL_VERSION = v2.1.0`):

- **Deterministic Evaluation** — Findings are deduplicated using canonical JSON serialization of evidence and canonically sorted so scores are invariant to provider execution order.
- **Correlation Damping** — Reduces score inflation when multiple findings fire in the same category (`1.0 → 0.6 → 0.35`) or when multiple providers flag the same underlying indicator (`1.0 → 0.4 → 0.2`).
- **Evidence-Provenance Validation** — Unverified community pulses, shared IPs, bulk sweeps, or uncorroborated flags cannot independently trigger a confirmed `Malicious` verdict.
- **Dual Scores** — Outputs both:
  - `overallScore` (`0–100`): Active threat and deception risk.
  - `securityPostureScore` (`0–100`): Technical configuration hardening (`100` = fully hardened).
- **Finding-Driven Verdicts** — Maps scans to `Malicious`, `High Risk`, `Suspicious`, `Inconclusive`, `No Known Threat Detected`, or `Scan Failed` — never claiming a site is guaranteed safe.

---

## Monorepo Structure

```text
VERIFEYE/
├── apps/
│   ├── api/                  # @verifeye/api — Express REST API, SQLite WAL, services & tests
│   │   ├── src/
│   │   │   ├── admin/        # Admin governance & audit service
│   │   │   ├── auth/         # Auth middleware, OTP, email, entitlements
│   │   │   ├── billing/      # Plan & billing logic
│   │   │   ├── credits/      # Append-only ACID credit ledger
│   │   │   ├── database/     # Connection, migrations, seeders
│   │   │   ├── monitoring/   # Continuous watchlist service
│   │   │   ├── reports/      # Report export service
│   │   │   ├── routes/       # auth, account, scans, reports, billing, monitoring, admin
│   │   │   ├── scans/        # Orchestrator, redirect resolver, SSRF guard
│   │   │   ├── scripts/      # bootstrap-admin, live-diagnostics, provision-enterprise
│   │   │   └── services/     # allowance, guest, extension-link, api-key-2fa, totp
│   │   └── tests/            # Integration & regression test suites
│   ├── web/                  # @verifeye/web — React 19 + Vite + Tailwind CSS dashboard
│   │   └── src/
│   │       ├── admin/        # Admin Control Center (login + 9 management tabs)
│   │       ├── components/   # Navbar, Sidebar, AuthModal, charts, motion, UI kit
│   │       ├── context/      # AuthContext, ThemeContext
│   │       └── views/        # Landing, Overview, NewScan, Explorer, Detail, Analytics,
│   │                         # Monitoring, Billing, ApiKeys, Settings, DocsApi, Pricing, etc.
│   └── extension/            # @verifeye/extension — Chromium Manifest V3 extension
│       ├── manifest.json
│       ├── scripts/          # verify-extension.mjs build verifier
│       └── src/              # background.ts, content.ts, popup/
├── packages/
│   ├── shared-contracts/     # @verifeye/shared-contracts — Shared TS types & DTOs
│   ├── detection-rules/      # @verifeye/detection-rules — 13 detectors + threat intel
│   └── risk-engine/          # @verifeye/risk-engine — Explainable risk scoring engine
├── docs/                     # Architecture, schema, API spec, checklist & threat model
├── scripts/
│   └── dev.mjs               # Runs API & Web dev servers together
├── .env.example              # Environment variable template
└── package.json              # npm workspaces root configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** `v20+` or `v22+` LTS (uses built-in SQLite support)
- **npm** `v9+`
- **Google Chrome / Microsoft Edge / Brave** (optional, for the browser extension)

### 1. Install Dependencies

```bash
git clone https://github.com/<your-org>/VERIFEYE.git
cd VERIFEYE
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your secrets and optional threat-intelligence keys:

```bash
cp .env.example .env
```

### 3. Migrate & Seed the Database

```bash
# Linux / macOS / Bash
npm run db:migrate && npm run db:seed

# Windows PowerShell
npm run db:migrate; npm run db:seed
```

To bootstrap or update the admin account from environment variables:

```bash
npm run bootstrap:admin
```

### 4. Build All Workspaces

```bash
npm run build
```

### 5. Run in Development

Start both the API (`http://localhost:4000`) and Web Dashboard (`http://localhost:5173`) with a single command:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:api   # Backend API on http://localhost:4000 (health: /health)
npm run dev:web   # Web Dashboard on http://localhost:5173
```

---

## Browser Extension Setup

1. Build and verify the extension bundle:
   ```bash
   npm run dev:extension
   # Runs vite build && node scripts/verify-extension.mjs
   ```
   You can also verify the existing build anytime with `npm run verify:extension`.
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select `apps/extension/dist`.
5. Pin the **VERIFEYE — Security & Deceptive Pattern Scanner** icon to your toolbar.

> The web dashboard also serves a packaged zip at `GET /api/v1/download/extension` when `verifeye-extension.zip` is present.

---

## Environment Configuration

Key variables defined in [`.env.example`](.env.example):

| Group | Variables |
| --- | --- |
| **Server & URLs** | `PORT`, `NODE_ENV`, `API_BASE_URL`, `WEB_BASE_URL`, `CORS_ORIGINS` |
| **Database** | `DATABASE_PATH` (default: `./data/verifeye.db`) |
| **Auth & Cookies** | `JWT_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `COOKIE_SECRET` |
| **Threat Intel** | `GOOGLE_SAFE_BROWSING_API_KEY`, `THREAT_FEED_CACHE_TTL_MINUTES`, `URLHAUS_AUTH_KEY`, `OPENPHISH_CACHE_TTL_MINUTES`, `OTX_API_KEY`, `NVD_API_KEY`, `CISA_KEV_CACHE_TTL_HOURS` |
| **Billing** | `PAYMENT_PROVIDER`, `PAYMENT_WEBHOOK_SECRET`, `PAYMENT_API_KEY` |
| **Email / OTP** | `EMAIL_PROVIDER`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` |
| **Admin Portal** | `ADMIN_PORTAL_PATH`, `VITE_ADMIN_PORTAL_PATH`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SECRET_KEY`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD` |

> Never commit `.env` files, API keys, or `.secrets/` directories to version control.

---

## API Overview

Base URL: `http://localhost:4000`

| Route | Purpose |
| --- | --- |
| `GET /health` | Service health, scanner version, uptime, and SQLite connectivity |
| `/api/v1/auth` | Registration, login, logout, refresh, and OTP flows |
| `/api/v1/account` | Profile, allowances, extension linking, API keys, and TOTP 2FA |
| `/api/v1/scans` | Create/execute scans, retrieve verdicts, findings, and evidence |
| `/api/v1/reports` | Export scan reports (sanitized against spreadsheet formula injection) |
| `/api/v1/billing` | Plans, credit balance, ledger history, and top-ups |
| `/api/v1/monitoring` | Watchlists, scheduled checks, and change-detection alerts |
| `/api/v1/admin` | Admin Control Center APIs (protected by admin auth) |
| `GET /api/v1/download/extension` | Downloads packaged `verifeye-extension.zip` |

Custom headers supported by CORS: `Authorization`, `X-Guest-Id`, `X-Api-Key`, `X-Client-Type`, `Idempotency-Key`.

---

## Admin Control Center

The Admin Control Center is intentionally excluded from public navigation and mounted at the path configured by `ADMIN_PORTAL_PATH` / `VITE_ADMIN_PORTAL_PATH` (see [`.env.example`](.env.example)).

Unauthenticated or non-admin visitors see a generic 404 screen. Authorized administrators get dedicated tabs for:
- **Dashboard** — System telemetry and overview metrics
- **Users** & **Guests** — Account and anonymous guest allowance management
- **Scans** — Global scan inspection
- **Credits** — Audit-logged manual credit adjustments
- **Plans** — Subscription plan configuration
- **Threat Intel** — Provider status and feed diagnostics
- **Audit Logs** — Immutable administrative action history
- **Settings** — Platform governance configuration

---

## Testing & Diagnostics

```bash
# Run all test suites across workspaces (@verifeye/detection-rules, @verifeye/risk-engine, @verifeye/api)
npm test

# Run live provider & platform diagnostics
npm run diagnostics

# Verify the built browser extension bundle
npm run verify:extension
```

Test suites live under:
- `packages/detection-rules/tests/` — detector behavior, accuracy eval, Google Safe Browsing, OTX reliability, phishing regression, threat intel
- `packages/risk-engine/tests/` — scoring, overrides, deduplication, and invariants
- `apps/api/tests/` — API integration, guest scanning, auth, separate admin auth, freemium linking modes, admin control center, and regression tests

---

## Documentation

Additional design and technical references live in [`docs/`](docs/):

- [System Architecture](docs/architecture.md)
- [API Specification](docs/api-specification.md)
- [Database Schema](docs/database-schema.md)
- [Threat Model](docs/threat-model.md)
- [Implementation Checklist](docs/implementation-checklist.md)

---

## License

Proprietary — Copyright © 2026 VERIFEYE Team. All rights reserved.
