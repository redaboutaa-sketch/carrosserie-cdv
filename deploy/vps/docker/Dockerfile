# Carrosserie CDV — image de production (TanStack Start / Nitro preset node-server)
# Contexte de build : /opt/carrosserie-cdv/app (dépôt Git, non modifié)
# Contexte additionnel "assets" : /opt/carrosserie-cdv/assets (images Lovable rapatriées)

ARG BUN_IMAGE=oven/bun:1.3.14@sha256:e10577f0db68676a7024391c6e5cb4b879ebd17188ab750cf10024a6d700e5c4
ARG NODE_IMAGE=node:22.23.3-bookworm-slim@sha256:3ed98443660ff48413b5af19ecefce3b9d50845a901a43420d47cc63a9fddbe9

# --- Dépendances, strictement selon bun.lock ---------------------------------
FROM ${BUN_IMAGE} AS deps
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

# --- Tests (Vitest sous Node : sous le runtime Bun, zod ne se charge pas) ----
FROM ${NODE_IMAGE} AS test
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN node node_modules/vitest/vitest.mjs run

# --- Build de production --------------------------------------------------------
FROM ${BUN_IMAGE} AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Force la sortie Node (le défaut hors Lovable est cloudflare-module).
ENV NITRO_PRESET=node-server NODE_ENV=production
# Dépendance artificielle sur l'étape test : un test KO bloque le build.
COPY --from=test /app/package.json /tmp/tests-passed
# Images hébergées par Lovable, servies localement au même chemin. Copiées AVANT le build :
# Nitro fige au build la liste des fichiers statiques qu'il sert.
COPY --from=assets __l5e/ public/__l5e/
RUN bun run build \
 && test -f .output/server/index.mjs

# --- Runtime minimal, non-root ---------------------------------------------------
FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
WORKDIR /srv
COPY --from=build --chown=root:root /app/.output ./
ARG GIT_SHA=unknown
LABEL org.opencontainers.image.revision=${GIT_SHA} \
      org.opencontainers.image.source=https://github.com/redaboutaa-sketch/carrosserie-cdv
ENV GIT_SHA=${GIT_SHA}
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server/index.mjs"]
