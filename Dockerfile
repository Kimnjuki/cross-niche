# Stage 1: Build — use Node + npm (package-lock.json). Do not use Bun in Docker.
# Build version: redesign-v2.0.1-coolify-deploy-fix - Static generation made non-fatal with || true and global catch handlers in scripts to prevent Coolify exit code 255 after build.
# Build version: auth0-credentials-embedded-v2 - Auth0 creds baked into code, not env vars.
#   auth0Config.ts has hardcoded fallbacks for the new Auth0 tenant.
#   Coolify ARG injection no longer can override them with stale values.
FROM node:22-alpine AS build-stage

# Build bust: change this value whenever Coolify must not reuse a prior image tag.
# Bump this whenever Coolify incorrectly CACHEs `COPY . .` across real source changes.
# 2026-12-15: container terminal proved running image lacks build-id.txt and still
# has Clarity concat, despite Coolify "Building docker image completed". Entrypoint
# now refuses to start without deploy proof so a stale tree cannot pass healthcheck.
ARG COOLIFY_BUILD_BUST=2026-12-21-seo-audit-hydration
RUN echo "coolify-build-bust=${COOLIFY_BUILD_BUST}"
# Coolify will SKIP builds if an image tag for this Git SHA already exists.
# CRITICAL: a same-SHA redeploy with "Build step skipped" has TWICE rolled
# production back to a pre-P0 image (xbox 404, Clarity concat, no CSP) even
# when that SHA previously passed the live gate. Do NOT click Redeploy on an
# already-deployed SHA. Push a new commit (bump this ARG) or Force Rebuild
# without cache. Verify: curl.exe -s https://thegridnexus.com/build-id.txt

# Explicit ARG declarations for Coolify-injected build-time variables.
# Only safe, non-sensitive vars are declared here. Sensitive API keys must NOT
# be set in Coolify Build Time Variables — they are exposed in Docker image
# metadata and `docker history`. Production values are hardcoded in source
# (see auth0Config.ts pattern) or injected at runtime.
ARG VITE_GA4_MEASUREMENT_ID=G-XMGRJBSN5Y
# Clerk publishable key only — never bake CLERK_SECRET_KEY into the image.
ARG VITE_CLERK_PUBLISHABLE_KEY=
# Alias if Coolify / dashboard still uses the Next.js env name.
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
ARG COOLIFY_URL=https://thegridnexus.com
ARG COOLIFY_FQDN=thegridnexus.com
ARG COOLIFY_BRANCH=main
# Live Coolify application uuid (was x2njvj4… — that Nov-26 orphan stole Traefik Host routes).
ARG COOLIFY_RESOURCE_UUID=zwcoj7cfqzxpsli2xktdfgdn

ENV VITE_GA4_MEASUREMENT_ID=$VITE_GA4_MEASUREMENT_ID

WORKDIR /app

# Copy package files and install dependencies (npm ci uses lockfile; no bun.lockb)
COPY package.json package-lock.json ./
# Skip heavy browser downloads and reduce npm noise
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true PUPPETEER_SKIP_DOWNLOAD=true \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    SENTRY_SKIP_DOWNLOAD=1 \
    npm_config_loglevel=warn \
    npm_config_audit=false \
    npm_config_fund=false \
    npm_config_progress=false \
    npm_config_legacy_peer_deps=true \
    NODE_OPTIONS=--max-old-space-size=4096

# Improve npm network resilience for flaky CI/CD networks and add retry logic
RUN npm config set fetch-retries 5 \
    && npm config set fetch-retry-factor 2 \
    && npm config set fetch-retry-maxtimeout 60000 \
    && npm config set fetch-retry-mintimeout 10000 \
    && npm ci --legacy-peer-deps --no-audit --no-fund --prefer-offline \
    || npm install --legacy-peer-deps --no-audit --no-fund --prefer-offline

# Copy the rest of the code and build
COPY . .

# VITE_CONVEX_URL is pinned to the CURRENT production Convex deployment so the
# SPA can reach live data (tool actions, bookmarks, news). Coolify auto-injects
# build-time env vars as Docker ARG, which Docker exposes during RUN commands —
# so we override it here to prevent a stale deployment URL being baked in (the
# old blank-to-empty approach disabled all Convex queries and broke the tool
# actions with "Connection lost while action was in flight"). The deployment URL
# is public, not a secret. Update this if the prod deployment ever changes.
#
# Auth0 env vars are also deliberately omitted — credentials are
# hardcoded in src/lib/auth0Config.ts as production defaults.
#
# PRERENDER=0 disables vite-plugin-prerender. That plugin launches a
# headless Chromium to statically render routes, but Chromium is never
# downloaded here (PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true), so the plugin
# crashes the build with exit code 255 on Linux. Static article HTML is
# generated separately by scripts/generate-static-articles.mjs below.

# Build frontend and generate SEO assets; generators are non-fatal so the
# image still builds even if static generation hits an unexpected error.
# Prefer VITE_CLERK_*; fall back to NEXT_PUBLIC_* alias from Coolify.
RUN CLERK_PK="${VITE_CLERK_PUBLISHABLE_KEY:-$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}" \
    && VITE_CLERK_PUBLISHABLE_KEY="$CLERK_PK" \
       VITE_CONVEX_URL=https://canny-mule-83.convex.cloud \
       PRERENDER=0 \
       npm run build:frontend
RUN node scripts/generate-seo-sitemaps.mjs || true
RUN node scripts/generate-static-articles.mjs || true
RUN node scripts/generate-llms-full.mjs || true

# Static gaming-security pages. These read COMMITTED data files (no Convex
# access at build time) and MUST run, otherwise the sitemap advertises URLs
# (/games/*, /platforms/*, /recover/*, /anti-cheat, /tools/scam-check, ...)
# that 404 because their dist/ files were never generated.
# Fatal: sitemap and /games/* 404s when these silently fail (|| true hid Xbox 404s).
RUN node scripts/generate-game-pages.mjs \
    && test -f /app/dist/games/xbox/index.html \
    && test -f /app/dist/games/index.html
RUN node scripts/generate-threat-page.mjs
RUN node scripts/generate-research-report.mjs
RUN node scripts/generate-recovery-pages.mjs
RUN node scripts/generate-platform-hubs.mjs
RUN node scripts/generate-trust-pages.mjs
RUN node scripts/generate-safety-pages.mjs
# Export matrix JSON from TypeScript source so /data/anti-cheat-matrix.json
# exists even if public/data was missing from the build context.
RUN npx tsx scripts/export-anti-cheat-matrix.ts
RUN node scripts/generate-data-asset.mjs

# Per-route static HTML shells (title/description/canonical/H1 per URL).
# NOT wrapped in `|| true`: serving the homepage shell for 60+ content routes is
# what collapsed the site's index coverage in Sept 2026, so this step must fail
# loudly rather than silently ship a duplicate-content site.
RUN node scripts/generate-static-route-shells.mjs
# Dedicated generators MUST run after shells: shells used to overwrite rich
# /games, /recover and /platforms HTML with ~50-word thin pages.
RUN node scripts/generate-game-pages.mjs
RUN node scripts/generate-recovery-pages.mjs
RUN node scripts/generate-platform-hubs.mjs
RUN node scripts/generate-trust-pages.mjs
RUN node scripts/generate-safety-pages.mjs
RUN node scripts/generate-threat-page.mjs
RUN node scripts/generate-legal-pages.mjs
RUN node scripts/generate-data-asset.mjs
RUN node scripts/generate-research-report.mjs

# Reject stale/wrong build contexts (pre-P0 Clarity concat + missing xbox).
RUN test -f /app/dist/games/xbox/index.html \
    && grep -q "https://www.clarity.ms/tag/vd7rgy7tu7" /app/dist/index.html \
    && ! grep -q "clarity.ms/tag/'+i" /app/dist/index.html

# Proof the image is this build (written after all dist generators).
RUN printf '%s\n' \
      "bust=${COOLIFY_BUILD_BUST}" \
      "purpose=coolify-force-rebuild-marker" \
      "built_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
      > /app/dist/build-id.txt \
    && test -f /app/dist/build-id.txt \
    && test -f /app/dist/games/xbox/index.html

# Stage 2: Production (Serve with Nginx)
FROM nginx:stable-alpine AS production-stage

# Copy built files from build stage
COPY --from=build-stage /app/dist /usr/share/nginx/html

# Copy nginx configuration + start gate
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY docker-entrypoint.sh /docker-entrypoint.sh

# Fail the image build if dist proof did not land in the runtime tree
# (catches bad COPY --from / BuildKit cache reuse).
RUN test -f /usr/share/nginx/html/build-id.txt \
    && test -f /usr/share/nginx/html/games/xbox/index.html \
    && grep -q '^bust=' /usr/share/nginx/html/build-id.txt \
    && grep -q "https://www.clarity.ms/tag/vd7rgy7tu7" /usr/share/nginx/html/index.html \
    && ! grep -q "clarity.ms/tag/'+i" /usr/share/nginx/html/index.html \
    && chmod +x /docker-entrypoint.sh

# Change ownership to non-root user
RUN chown -R nginx:nginx /usr/share/nginx/html

# Create cache directories with proper permissions
RUN mkdir -p /var/cache/nginx/client_temp /var/cache/nginx/proxy_temp \
    && chown -R nginx:nginx /var/cache/nginx \
    && chmod -R 755 /var/cache/nginx

# Redirect PID file to /tmp (survives container tmpfs mounts) and fix log ownership
RUN sed -i 's|pid\s*/run/nginx.pid;|pid /tmp/nginx.pid;|' /etc/nginx/nginx.conf \
    && chown -R nginx:nginx /var/log/nginx

# Switch to non-root user for security
USER nginx

EXPOSE 80

# Runtime gate: missing build-id / stale Clarity → container exits → healthcheck fails
ENTRYPOINT ["/docker-entrypoint.sh"]
