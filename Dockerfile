# =========================================================
# Stage 1: Build the React frontend
# =========================================================
FROM node:24-alpine AS frontend-builder

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy workspace config files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.json tsconfig.base.json ./

# Copy all packages needed to build the frontend
COPY lib/api-spec ./lib/api-spec
COPY lib/api-client-react ./lib/api-client-react
COPY lib/api-zod ./lib/api-zod
COPY lib/db ./lib/db
COPY artifacts/ecommerce ./artifacts/ecommerce

# Install dependencies (frozen lockfile for reproducibility)
RUN pnpm install --frozen-lockfile

# Run codegen (generates typed API hooks from OpenAPI spec)
RUN pnpm --filter @workspace/api-spec run codegen

# Build the frontend (outputs to artifacts/ecommerce/dist)
# BASE_PATH defaults to "/" when not set — no env var needed for Docker builds
RUN pnpm --filter @workspace/ecommerce run build

# =========================================================
# Stage 2: Build the Express API backend
# =========================================================
FROM node:24-alpine AS backend-builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.json tsconfig.base.json ./
COPY lib/api-spec ./lib/api-spec
COPY lib/api-client-react ./lib/api-client-react
COPY lib/api-zod ./lib/api-zod
COPY lib/db ./lib/db
COPY scripts ./scripts
COPY artifacts/api-server ./artifacts/api-server

RUN pnpm install --frozen-lockfile

# Run codegen to build api-zod (required by api-server)
RUN pnpm --filter @workspace/api-spec run codegen

# Build the backend bundle (outputs to artifacts/api-server/dist/index.cjs)
RUN pnpm --filter @workspace/api-server run build

# =========================================================
# Stage 3: Production image — Nginx serves static frontend
#           and proxies /api/* to the Node backend
# =========================================================
FROM nginx:1.27-alpine AS production

# ---- Install Node.js (for running the Express backend) ----
RUN apk add --no-cache nodejs npm

# ---- Non-root user setup for OpenShift compatibility ----
#
# OpenShift Security Context Constraints (SCC) run containers with an
# arbitrary UID from the project's UID range (typically 1000000000+),
# always in the root group (GID 0).
#
# nginx's master process needs to bind port 8080 (non-privileged) and
# write to cache/log dirs. We:
#   1. Relax ownership/permissions on required dirs so any UID in GID 0 can write.
#   2. Set USER 1001 as the explicit non-root fallback for plain Docker / Podman.
#      OpenShift will override this with its arbitrary UID — that is expected
#      and works correctly because of the group-writable permissions below.
#
# For stricter SCC requirements (restricted vs. anyuid), consult your OpenShift
# cluster administrator. The "restricted" SCC will override USER 1001 anyway.
RUN chown -R 0:0 /var/cache/nginx /var/run /var/log/nginx /etc/nginx/conf.d \
                 /usr/share/nginx/html \
    && chmod -R g+rwX /var/cache/nginx /var/run /var/log/nginx /etc/nginx/conf.d \
                      /usr/share/nginx/html

WORKDIR /app

# Copy the backend bundle
COPY --from=backend-builder /app/artifacts/api-server/dist/index.cjs ./server.cjs

# Copy the production frontend assets to nginx's serve directory
COPY --from=frontend-builder /app/artifacts/ecommerce/dist /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Run as UID 1001 (non-root) for Docker/Podman compatibility.
# OpenShift will override this with its own arbitrary UID — that's intentional.
USER 1001

# Expose port 8080 (non-privileged, OpenShift-safe)
EXPOSE 8080

# Start both Node.js API server and Nginx
CMD sh -c "PORT=3001 DATABASE_URL=${DATABASE_URL} node /app/server.cjs & nginx -g 'daemon off;'"
