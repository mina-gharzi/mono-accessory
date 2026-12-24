# MONO ACCESSORY

A full-stack Persian (RTL) storefront for jewelry, glasses, and fashion accessories, built with Next.js App Router, Prisma, and PostgreSQL.

Live demo: https://mono-accessory.vercel.app

Note: the live demo uses the mock payment gateway (no real charges). Image upload is disabled on Vercel because the filesystem is read-only; product images there come from seeded/demo data.

## Screenshots

| | |
| --- | --- |
| ![Home page](docs/screenshots/home.png)<br>Home | ![Shop page](docs/screenshots/shop.png)<br>Shop (filters, sort, search) |
| ![Product page](docs/screenshots/product.png)<br>Product detail | ![Cart and checkout](docs/screenshots/cart-checkout.png)<br>Cart / checkout |
| ![Admin dashboard](docs/screenshots/admin.png)<br>Admin | ![Mobile home](docs/screenshots/mobile-home.png)<br>Mobile home |

## Features

### Storefront
- Persian RTL UI, Jalali date display (`Intl` fa-IR-u-ca-persian, display only), Toman prices, local Pinar font, arch-frame visual system.
- Home, shop, product detail, collection pages, about/contact/FAQ/terms/shipping-returns, and a custom 404.
- Shop search, category/color/price/in-stock filters, sort, and URL-driven state.
- Product gallery with zoom, color/model variants, stock state, specs, similar products, wishlist, and moderated customer reviews.

### Shop-specific
- "Complete the look" section ("ست کن با") with add-all-to-cart.
- Gift wrapping option with card message at checkout.
- Admin-managed promo banner with copy action and checkout promo-code prefill.
- Low-stock label, cart upsell, and free-shipping progress hint.

### Checkout and orders
- Server-computed totals only; client never computes prices.
- Discount codes (minimum order, expiry, usage limits), fixed shipping cost, and a configurable free-shipping threshold.
- Mock payment behind a `PaymentProvider` interface.
- Order creation runs in a Prisma transaction (stock validation/decrement, discount revalidation/usage increment, cart clear). Paid callbacks are idempotent; cancel restores stock and discount usage once.

### Admin
- Products (images, variants, stock, specs), categories, orders with status flow, customers, discounts, reviews, and sales dashboard/settings.
- All admin authorization is enforced on the server (`requireAdmin` in every admin action/data function).

### Engineering
- Next.js 16 App Router with cacheComponents/PPR, React 19, TypeScript, Tailwind CSS v4, customized shadcn/ui.
- Prisma 7 + PostgreSQL, Zod validation on every server input.
- Custom auth: mobile number + password, `jose` JWT in an httpOnly cookie, `bcryptjs` hashing; structured to be OTP-ready (`mobileVerifiedAt` exists).
- `PaymentProvider` and `ImageStorage` interfaces for replaceable gateway/storage drivers.

## Quality

### Lighthouse (mobile)

| Route | Performance | Accessibility | Best Practices | SEO | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| `/` | TODO | TODO | TODO | TODO | PLACEHOLDER_SCORES: paste production Lighthouse mobile scores here. |
| `/product/[slug]` | TODO | TODO | TODO | TODO | PLACEHOLDER_SCORES |
| `/shop` | TODO | TODO | TODO | TODO | PLACEHOLDER_SCORES |

### Tests

| Suite | Files | Tests | Command |
| --- | ---: | ---: | --- |
| Unit | 14 | 142 | `npm run test:unit` |
| Integration | 2 | 7 | `npm run test:integration` |
| E2E (Chromium) | 4 | 4 | `npm run test:e2e` |

Unit tests cover pure logic (mobile normalization, password/redirect rules, totals, discount rules, order status, review validation, shop params). Integration tests run against `TEST_DATABASE_URL` (real Prisma) for transactional order/stock/discount/payment/review behavior. E2E covers purchase flow, access control, and admin order status flow against a production build.

## Architecture

```text
src/
  app/          routes, layouts, server actions, route handlers
  components/   UI grouped by feature (home, shop, product, cart, admin, ui, ...)
  lib/          pure helpers: formatting, params, stock, defer, site config
  server/       data access and business logic (never imported by client code)
  generated/    Prisma client output
prisma/         schema, migrations, seed
tests/          unit, integration, e2e suites
deploy/         Docker/Nginx/Caddy deployment assets
docs/           deployment and operational docs
```

Key rules:
- Business logic lives in `src/server/*`; UI does not access the database directly.
- `requireAdmin` is called inside every admin server action/data function (layout is not a security boundary). Ownership checks run on the server.
- Admin/account list pages use a synchronous page shell plus an async child inside `<Suspense>` with a skeleton fallback; `searchParams`/data are not awaited at the page top level.

## Getting started

### Prerequisites

- Node.js 20+
- npm
- PostgreSQL (Neon is the intended provider)
- Chromium for E2E: `npx playwright install chromium`

### Install

```bash
npm install
cp .env.example .env
```

Fill in `.env` as described below.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by the app. Development may use a Neon pooled URL; production uses a single local URL, for example `?sslmode=disable`. |
| `DIRECT_DATABASE_URL` | Migrations | Unpooled connection string used by Prisma CLI for migrations. Falls back to `DATABASE_URL` when unset; not needed for a local PostgreSQL. |
| `DB_POOL_MAX` | No | Maximum number of pooled database connections. Defaults to `10`; keep it within the provider limit. |
| `TEST_DATABASE_URL` | Tests | Disposable database for integration/E2E. Must differ from `DATABASE_URL`, and host or database name must contain `test`. |
| `ADMIN_MOBILE` | Seed | Mobile number of the admin account created by seed scripts. |
| `ADMIN_PASSWORD` | Seed | Password of the seeded admin account. |
| `SEED_DEMO_REVIEWS` | No | When `true`, seed also creates clearly marked demo reviews and demo customer accounts. Keep unset/`false` for real data. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public site URL used for canonical URLs, Open Graph metadata, sitemap and robots. |
| `AUTH_SECRET` | Yes | Secret used to sign session JWTs. At least 32 characters. |
| `PAYMENT_PROVIDER` | No | Payment provider id. Only `mock` is implemented; defaults to `mock`. |
| `IMAGE_STORAGE` | No | Image storage driver. Only `local` is implemented; defaults to `local`. |
| `UPLOAD_DIR` | Production | Directory for runtime uploads. Defaults to `uploads/` in the project root; use an absolute persistent path in production. |
| `TRUST_PROXY` | Proxy | Set to `true` only behind a reverse proxy that sets `X-Forwarded-For`; login rate limiting then uses the first forwarded entry. |
| `E2E_BASE_URL` | No | Base URL for Playwright. Defaults to `http://localhost:3000`. |

### Database setup

1. Create a PostgreSQL database (Neon: use pooled URL in `DATABASE_URL` and direct/unpooled URL in `DIRECT_DATABASE_URL` for migrations).
2. Create a separate test database and put its URL in `TEST_DATABASE_URL` (name/host must contain `test`).
3. Apply migrations:

   ```bash
   npm run db:migrate
   ```

   On an existing environment use `npx prisma migrate deploy`.
4. Seed catalog/settings/admin:

   ```bash
   npm run db:seed
   ```

   The admin account is created from `ADMIN_MOBILE` and `ADMIN_PASSWORD`. Sign in at `/login` to reach `/admin`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Start the production server with `next start`. |
| `npm run start:standalone` | Copy assets into `.next/standalone` and run the standalone production server. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run TypeScript without emitting. |
| `npm test` | Run unit and integration tests. |
| `npm run test:unit` | Run unit tests only (no database). |
| `npm run test:integration` | Run integration tests against `TEST_DATABASE_URL`. |
| `npm run test:e2e` | Migrate, seed, build, start, and run the Playwright suite. |
| `npm run test:e2e:db` | Migrate and seed the test database only. |
| `npm run db:generate` | Regenerate the Prisma client. |
| `npm run db:migrate` | Create and apply a migration in development. |
| `npm run db:seed` | Seed catalog, settings, and admin account (demo/dev). |
| `npm run db:seed:production` | Create only admin account and store settings for a real deployment. |
| `npm run db:seed:new-products` | Add new product records without replacing the full demo catalog. |
| `npm run db:studio` | Open Prisma Studio. |

### Demo data scripts

- `npm run db:seed` - full local/demo catalog + settings + admin.
- `npm run db:seed:production` - minimal production bootstrap (admin + settings only).
- `npm run db:seed:new-products` - additive product seeding.

Warning: the demo database is shared. Do not run full/demo seeds against it; use `db:seed:production` for real deployments and `db:seed:new-products` only when intentionally adding products.

## Tests

Run unit tests (no database):

```bash
npm run test:unit
```

Run integration tests (requires disposable `TEST_DATABASE_URL`):

```bash
npm run test:integration
```

Run E2E (requires `TEST_DATABASE_URL`, free port 3000, and seeded admin credentials):

```bash
npm run test:e2e
```

### Local test database (recommended)

```bash
docker run -d --name mono-test-postgres \
  -e POSTGRES_DB=mono_test \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 127.0.0.1:5433:5432 \
  -v mono-test-postgres-data:/var/lib/postgresql/data \
  postgres:17-alpine
```

```bash
TEST_DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5433/mono_test?sslmode=disable
```

Apply migrations once (pass both URLs only to this command):

```bash
DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:5433/mono_test?sslmode=disable' \
DIRECT_DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:5433/mono_test?sslmode=disable' \
npx prisma migrate deploy
```

Safety guard: integration/E2E setup throws when `TEST_DATABASE_URL` is missing, matches `DATABASE_URL`/`DIRECT_DATABASE_URL`, or does not contain `test` in host/database name. Do not export test DB URLs globally; `prisma.config.ts` prefers `DIRECT_DATABASE_URL`.

## Docker / production deployment

The app runs as a Node server behind a reverse proxy with PostgreSQL. See [`docs/DEPLOY.md`](docs/DEPLOY.md) for the full self-hosted Linux VPS guide (Docker Compose, Nginx, backups/restore). `.env.production.example` documents production variables.

Key deployment notes:
- Build requires a reachable database (storefront pages use `use cache`/PPR prerender). Set `NEXT_PUBLIC_SITE_URL` before build (inlined at build time).
- Release: install, `npx prisma migrate deploy`, `npm run db:seed:production`, `npm run build`, `npm run start:standalone` (or Docker stack in `deploy/`).
- Keep secrets out of build artifacts: `postbuild` removes copied env files from `.next/standalone`; launcher loads env files with Next.js precedence without overriding process-manager variables.
- Production startup refuses unsafe config (missing/weak/template `AUTH_SECRET`, weak/template `ADMIN_PASSWORD` when set, missing/non-HTTPS `NEXT_PUBLIC_SITE_URL`, missing `DATABASE_URL`).
- Set `UPLOAD_DIR` to persistent storage and back it up; runtime `public/` writes are not served by the production server.
- HTTPS required (secure cookies). Set `TRUST_PROXY=true` only when the proxy sets `X-Forwarded-For`.
- `GET /api/health` returns `200` when `SELECT 1` succeeds within 3 seconds, otherwise `503`.

## Known limitations and roadmap

- **Payments are mocked.** `PAYMENT_PROVIDER=mock` never charges anyone; a real Iranian gateway must implement `PaymentProvider` before real sales.
- **OTP not enabled.** Auth is structured for it (`mobileVerifiedAt` is in place), but verification is not active.
- **Abandoned pending orders reserve stock.** `PENDING` orders hold stock until paid/cancelled; a scheduled expiry/release job is planned.
- **No email/SMS notifications** for order or account events.
- **Local image storage only.** S3/Cloudinary-compatible driver planned; current `local` driver writes to `UPLOAD_DIR`.
- **Product photos are sample images** from public sources for demonstration only and must be replaced before real sales.

## License / credits

Sample product photos come from public sources and are used for demonstration only. Replace them with properly licensed assets before any commercial use.
