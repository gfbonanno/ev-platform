# syntax=docker/dockerfile:1.7
# Backend image. Build it from the repository root, because the backend
# needs the pnpm workspace and the API contract package:
#   docker build -f apps/backend/Dockerfile -t ev-platform-backend .

ARG NODE_IMAGE=node:22-alpine

# --- Build: install, build the contract and the backend, then copy the
# backend with its production dependencies only into /out.
# It runs on the build machine's own platform: the output is JavaScript
# with no native add-ons, so an arm64 image needs no CPU emulation.
FROM --platform=$BUILDPLATFORM ${NODE_IMAGE} AS build
RUN corepack enable
WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/backend/package.json apps/backend/
COPY packages/api-contract/package.json packages/api-contract/
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter backend...

COPY packages/api-contract packages/api-contract
COPY apps/backend apps/backend
RUN pnpm --filter @ev-platform/api-contract build \
 && pnpm --filter backend build \
 && pnpm --filter backend deploy --prod --legacy /out \
 && cp -r apps/backend/dist /out/dist

# --- Runtime: Node, the build output, and the production dependencies.
FROM ${NODE_IMAGE} AS runtime

# Amazon RDS certificate authorities, so TLS to RDS is checked.
ADD --chmod=444 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem /etc/ssl/certs/rds-global-bundle.pem

ENV NODE_ENV=production \
    NODE_EXTRA_CA_CERTS=/etc/ssl/certs/rds-global-bundle.pem \
    PORT=3001

WORKDIR /app
COPY --from=build --chown=root:root /out/package.json ./package.json
COPY --from=build --chown=root:root /out/node_modules ./node_modules
COPY --from=build --chown=root:root /out/dist ./dist

# The numeric id of the "node" user, so Kubernetes can check runAsNonRoot.
# The files belong to root, so the app cannot change its own code.
USER 1000
EXPOSE 3001

# Migrations: run the same image with
#   node node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js
CMD ["node", "dist/main.js"]
