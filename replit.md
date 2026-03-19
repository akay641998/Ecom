# Workspace

## Overview

pnpm workspace monorepo using TypeScript. E-commerce website with a React frontend and Express backend. Includes a Dockerfile and nginx.conf for GitHub CI/CD and OpenShift image builds.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle for backend), Vite (frontend)
- **Frontend**: React 19 + Vite + TailwindCSS + shadcn/ui
- **Docker**: Multi-stage Dockerfile + nginx.conf (OpenShift-compatible)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server (products, cart, health routes)
│   └── ecommerce/          # React + Vite e-commerce frontend
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
│       └── src/schema/
│           ├── products.ts # Products table
│           └── carts.ts    # Carts & cart_items tables
├── scripts/                # Utility scripts
│   └── src/seed.ts         # Database seed with 12 sample products
├── Dockerfile              # Multi-stage Docker build (frontend + backend → nginx)
├── nginx.conf              # Nginx config: serves React SPA, proxies /api to Express
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## E-Commerce Features

### Frontend Pages
- **Home** (`/`): Hero banner, product grid with category filter (All, Electronics, Clothing, Home, Sports), search by name
- **Product Detail** (`/products/:id`): Full product info, quantity selector, add to cart
- **Cart** (`/cart`): Item list with quantity controls, totals, remove items
- **Checkout** (`/checkout`): Order confirmation page

### API Endpoints (Express on `/api`)
- `GET /api/healthz` — Health check
- `GET /api/products` — List products (filter by category, search)
- `GET /api/products/:id` — Get single product
- `GET /api/cart?sessionId=` — Get/create cart
- `POST /api/cart` — Create new cart (returns sessionId)
- `POST /api/cart/items` — Add product to cart
- `DELETE /api/cart/items/:productId?sessionId=` — Remove item from cart
- `DELETE /api/cart/clear?sessionId=` — Clear cart

### Database Schema
- `products` — id, name, description, price, image_url, category, stock, rating, review_count
- `carts` — id, session_id
- `cart_items` — id, cart_id, product_id, quantity

## Docker & Nginx (for GitHub/OpenShift)

### Building the Image
```bash
docker build -t shopnow:latest .
docker run -p 8080:8080 -e DATABASE_URL=<your-url> shopnow:latest
```

### OpenShift Deployment
The image is OpenShift-compatible:
- Runs on port **8080** (non-privileged)
- nginx configured to write temp files to `/tmp/` (writable by any UID)
- All file permissions set for group root (GID 0) — works with arbitrary UIDs

### nginx.conf
- Serves React SPA at `/`
- Proxies `/api/*` to the Node.js backend on `127.0.0.1:3001`
- Static asset caching (1 year, immutable)
- SPA fallback: all non-API routes serve `index.html`
- `/health` endpoint for liveness probes

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes
- `pnpm --filter @workspace/scripts run seed` — seed 12 sample products

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server with ecommerce routes.

- Routes: `health.ts`, `products.ts`, `cart.ts`
- Depends on: `@workspace/db`, `@workspace/api-zod`, `uuid`

### `artifacts/ecommerce` (`@workspace/ecommerce`)

React 19 + Vite frontend with TailwindCSS and shadcn/ui components.

- Pages: Home, ProductDetail, Cart, Checkout
- Hooks: `use-cart-session.ts`, `use-shop.ts`
- Dependencies: `@workspace/api-client-react`, `lucide-react`, `clsx`, `tailwind-merge`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports schema for products, carts, cart_items.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config. Run `pnpm --filter @workspace/api-spec run codegen` to regenerate.

### `scripts` (`@workspace/scripts`)

Utility scripts. `src/seed.ts` seeds 12 sample products across Electronics, Clothing, Home, Sports categories.
