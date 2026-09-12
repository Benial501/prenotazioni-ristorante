# Demo online completa su Vercel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pubblicare Casa Napoli su Vercel con ordini, account e foto persistenti.

**Architecture:** SQLite resta la base della demo locale. Una variante PostgreSQL dello stesso schema alimenta Neon in produzione; la build Vercel genera Prisma per PostgreSQL. L'API foto usa una funzione di archiviazione che sceglie cartella locale in sviluppo e Vercel Blob online.

**Tech Stack:** Next.js 15, React 19, Prisma 6, SQLite, PostgreSQL su Neon, Vercel Blob, TypeScript.

**Spec:** `docs/superpowers/specs/2026-09-12-demo-online-vercel-design.md`

## Global Constraints

- Interfaccia interamente in italiano; ordini e prezzi sempre isolati per `restaurantId`.
- Il database SQLite e le foto locali non si trasferiscono e non si cancellano.
- Nessuna password online predefinita; segreti solo nelle variabili riservate dei servizi.
- Il seed online è esplicito e non parte a ogni deploy.
- Nessun pagamento reale o stampa termica automatica.

---

### Task 1: Doppio schema Prisma e build

**Files:** `prisma/schema.prisma`, `prisma/schema.postgres.prisma`, `package.json`, `scripts/check-prisma-schemas.mjs`, `.env.example`, `.gitignore`.

**Interfaces:** `npm run build` usa SQLite; `npm run build:vercel` usa PostgreSQL; `DATABASE_URL` in Vercel contiene la connessione Neon.

- [ ] **Step 1: Write the failing test.** Create `scripts/check-prisma-schemas.test.mjs` that imports `compareSchemas` from `scripts/check-prisma-schemas.mjs`, compares equal models with different datasource providers and then asserts a changed field raises a mismatch.
- [ ] **Step 2: Run test to verify it fails.** `node --test scripts/check-prisma-schemas.test.mjs` must fail because the checker is absent.
- [ ] **Step 3: Implement the minimal code.** Copy the SQLite schema to `prisma/schema.postgres.prisma` and change only the datasource provider to `postgresql`; implement `compareSchemas` by normalizing the provider line and comparing remaining text. Add `prisma:check` and `build:vercel` scripts; keep local scripts on `prisma/schema.prisma`.
- [ ] **Step 4: Run verification.** `node --test scripts/check-prisma-schemas.test.mjs`, `npm run prisma:check`, `npx prisma validate --schema prisma/schema.postgres.prisma`, and `npm run build`.
- [ ] **Step 5: Commit.** `git add prisma package.json package-lock.json scripts .env.example .gitignore && git commit -m "feat: add PostgreSQL build for online demo"`.

### Task 2: Persistenza delle foto online

**Files:** `src/lib/product-photo-storage.ts`, `src/lib/product-photo-storage.test.ts`, `src/app/api/admin/product-photo/route.ts`, `next.config.ts`, `package.json`, `package-lock.json`.

**Interfaces:** `saveProductPhoto(bytes, extension, restaurantId): Promise<string>` restituisce l'URL pubblico locale o Blob, in base all'ambiente; l'API continua a chiamare `inspectProductPhoto` prima del salvataggio.

- [ ] **Step 1: Write the failing test.** Assert that `photoStorageMode({ VERCEL: undefined })` is `local`, and that `photoStorageMode({ VERCEL: "1", BLOB_READ_WRITE_TOKEN: undefined })` rejects missing Blob configuration.
- [ ] **Step 2: Run test to verify it fails.** `npx tsx --test src/lib/product-photo-storage.test.ts` must fail because the storage selector is absent.
- [ ] **Step 3: Implement the minimal code.** Add `@vercel/blob`, save with `put('products/<restaurantId>/<uuid>.<ext>', Buffer.from(bytes), {access:'public'})` online and the existing filesystem code locally. Permit `*.public.blob.vercel-storage.com` in Next image configuration. Limit each photo to 4 MB because Vercel functions accept at most 4.5 MB per request.
- [ ] **Step 4: Run verification.** Unit tests, full `npx tsx --test src/lib/*.test.ts`, and `npm run build:vercel` with a non-sensitive PostgreSQL-shaped test URL used only for compilation.
- [ ] **Step 5: Commit.** `git add src next.config.ts package.json package-lock.json && git commit -m "feat: persist product photos in Vercel Blob"`.

### Task 3: Seed online sicuro e documentazione

**Files:** `prisma/seed.ts`, `scripts/seed-online.mjs`, `README.md`, `.env.example`, `vercel.json`.

**Interfaces:** `npm run db:seed:online` richiede `DATABASE_URL` PostgreSQL e `DEMO_RESTAURANT_PASSWORD` forte; esce senza modifiche se il ristorante esiste già. `vercel.json` usa `npm run build:vercel`.

- [ ] **Step 1: Write the failing test.** Add `scripts/seed-online.test.mjs` for `validateOnlineSeedEnvironment`: rejects missing URL, SQLite URL, missing or default demo password; accepts a PostgreSQL URL and a non-default password.
- [ ] **Step 2: Run test to verify it fails.** `node --test scripts/seed-online.test.mjs` must fail because validation is absent.
- [ ] **Step 3: Implement the minimal code.** Add validation before Prisma/seed startup, reject reseeding existing demo data online, add explicit script and deployment instructions. Ensure `.vercel/` and online environment files are ignored.
- [ ] **Step 4: Run verification.** Unit tests, full test suite, `npm run build`, `npm run build:vercel`, and `git diff --check`.
- [ ] **Step 5: Commit.** `git add prisma scripts README.md .env.example .gitignore vercel.json package.json && git commit -m "docs: prepare safe online initialization"`.

### Task 4: Provisioning e pubblicazione

**Files:** Vercel project settings, Neon database settings, Vercel Blob store, GitHub remote.

**Interfaces:** Vercel `DATABASE_URL` e `BLOB_READ_WRITE_TOKEN` sono segreti; `NEXT_PUBLIC_RESTAURANT_SLUG=casa-napoli` è pubblico.

- [ ] **Step 1: Authenticate.** Use Vercel CLI login; connect the existing GitHub repository to the Vercel project. Complete user-owned login handoff if required.
- [ ] **Step 2: Create storage.** Provision one Neon PostgreSQL database and one public Vercel Blob store in a nearby European region, within the initial free quotas. Do not enable a paid subscription.
- [ ] **Step 3: Configure and initialize.** Set protected Vercel environment variables, apply the PostgreSQL schema once to the empty database, run `db:seed:online` once with a newly chosen password, and verify no local database records were copied.
- [ ] **Step 4: Deploy and test.** Deploy preview, verify customer menu, guest checkout, restaurant login, order confirmation and image upload; then deploy production and recheck persistence after reload. Never publish an unusable production URL as complete.
- [ ] **Step 5: Synchronize source.** Push verified commits to GitHub `main`; report final Vercel URL, storage configuration and any remaining limitations.
