# Coolify Deployment Guide

## Overview

This site is deployed on Coolify using a multi-stage Docker build:
- **Build stage**: Node 22 Alpine → installs deps → builds with Vite → generates sitemaps + static articles
- **Production stage**: Nginx stable Alpine → serves built files

## Required Coolify Configuration

### Build Time Variables
Only set NON-SENSITIVE vars in Coolify Build Time Variables:
- `VITE_GA4_MEASUREMENT_ID` - Google Analytics ID
- `COOLIFY_URL` - Site URL
- `COOLIFY_FQDN` - Primary domain
- `COOLIFY_BRANCH` - Git branch (usually `main`)
- `COOLIFY_RESOURCE_UUID` - Auto-populated by Coolify

### DO NOT Set These Build Time Variables
Sensitive keys must NOT be set as Coolify Build Time Variables:
- `VITE_NVIDIA_API_KEY` - Production value is hardcoded in source (see `auth0Config.ts` pattern)
- `VITE_OPENAI_API_KEY` - Not currently used in production
- `VITE_AUTH0_DOMAIN` - Hardcoded in `src/lib/auth0Config.ts`
- `VITE_AUTH0_CLIENT_ID` - Hardcoded in `src/lib/auth0Config.ts`
- `VITE_AUTH0_AUDIENCE` - Hardcoded in `src/lib/auth0Config.ts`
- `VITE_CONVEX_URL` - Must be blank for Docker builds; SafeConvexProvider handles runtime connection

**Why?** Coolify auto-injects ALL build-time env vars as Docker ARGs. This exposes secrets in Docker image metadata and `docker history` output. Following the `auth0Config.ts` pattern, production credentials are hardcoded in source to prevent stale Coolify values from overriding them.

### Runtime Environment Variables
No runtime env vars are required. The container serves static files only.

## Known Issues and Gaps

### 1. Orphan Containers
Coolify may fail to clean up old containers after deployment:
```
Found orphan containers for this project.
```

**Impact**: Disk space usage on deployment server.

**Workaround**: Manually remove orphan containers:
```bash
docker container prune -f
```

Or use `--remove-orphans` flag if manually running docker compose.

### 2. Deprecated Docker Flags
Coolify uses deprecated `--time` flag for `docker stop`:
```
Flag --time has been deprecated, use --timeout instead
```

**Impact**: None - Docker still accepts the deprecated flag.

**Workaround**: None - this is a Coolify platform issue.

### 3. Container Race Condition
Sometimes Coolify tries to stop a container that was already removed:
```
Error response from daemon: No such container: <id>
```

**Impact**: None - deployment proceeds normally.

**Workaround**: None - this is a Coolify platform issue.

### 4. npm Network Reliability
During Docker builds, `npm ci` may fail with `ECONNRESET` due to network issues. The Dockerfile includes retry logic and falls back to `npm install`.

**Impact**: Longer build times on first attempt.

**Workaround**: None needed - fallback handles it automatically.

## Clerk publishable key (build-time)

Set **Build Time** `VITE_CLERK_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`)
to a Clerk publishable key. Prefer **`pk_live_…`** for thegridnexus.com. There is
no hardcoded key fallback in the image — missing env disables Clerk sign-in.

After changing the key, deploy with **Force Rebuild**.

## Root cause fixed 2026-12-15 (dual Traefik Host)

Two containers both advertised `Host(thegridnexus.com)` to Traefik:

| UUID | Role | Symptom |
|------|------|---------|
| `x2njvj4owio2rehys3l97m81` | Orphan Nov 26 stack | `last-modified: 26 Nov 2026`, Clarity `tag/'+i`, no `build-id` |
| `zwcoj7cfqzxpsli2xktdfgdn` | Live app (current) | Correct builds with entrypoint gate |

Same-SHA “Build step skipped” redeploys looked like image rollback, but Traefik
was simply load-balancing / preferring the orphan. Fixes applied on the server:

1. Stopped and removed the `x2njvj4…` container; moved its Coolify app dir to
   `x2njvj4….BAK-20261215`.
2. Pointed Coolify DB `applications.id=1` uuid/name at `zwcoj7cf…` / `cross-niche`.
3. Set `disable_build_cache=true` and refreshed Traefik `custom_labels` to
   **gzip-sse** on HTTP routers (no `redirect-to-https` — Cloudflare Flexible).
4. Pruned old `zwcoj7cf…` / `x2njvj4…` image tags except the live SHA.
5. Runtime `docker-entrypoint.sh` refuses to start without `build-id.txt` +
   fixed Clarity + xbox page.

**Invariant:** exactly one container may have Traefik `Host(thegridnexus.com)`.
Verify: `docker ps` → inspect labels → only `zwcoj7cf…` matches.

## Force Rebuild (required when nginx / shells do not update)

Coolify tags production images by **Git commit SHA**. If an image for that SHA
already exists and Coolify thinks build config is unchanged, it logs:

```text
No build configuration changed & image found (...:<sha>). Build step skipped.
```

Then it only does a rolling restart of the **old layers**. Git pushes alone will
not fix a bad/stale image for that SHA.

**Observed failure mode (2026-12-15, twice):** redeploy of `53184fe` and later
`124700f` both logged `Build step skipped` and each time rolled live back to a
**pre-P0** container (Clarity still `tag/'+i`, `/games/xbox` **404**,
`/build-id.txt` SPA HTML, no CSP) even though those SHAs had just passed the
gate after a real build. **Never click Redeploy on an already-built SHA.**
Use **Force Rebuild / Rebuild without cache**, or push a new commit that bumps
`COOLIFY_BUILD_BUST` in `Dockerfile`. If the deploy log says
`Build step skipped`, treat production as compromised until `/build-id.txt`
shows the expected `bust=` value. A telltale of the bad image is homepage
`last-modified: Thu, 26 Nov 2026` (and no `Content-Security-Policy` header).

**Observed failure mode (2026-12-15, build “completed” but public unchanged):**
deploy of `6d140b1` logged `Building docker image completed` + healthy rolling
update, yet `https://thegridnexus.com` still served Nov 26 HTML, `/forums`
**200** (repo nginx has `301` → `/`), and `/build-id.txt` SPA HTML. That means
**public traffic is not hitting the container Coolify just built** (wrong
Cloudflare origin, a second Coolify app on the same domain, Traefik pointing at
an old service, or a persistent volume over `/usr/share/nginx/html`).

On the Coolify app → **Terminal** (or SSH to the server):

```bash
wget -qO- http://127.0.0.1/build-id.txt | head
ls -la /usr/share/nginx/html/build-id.txt /usr/share/nginx/html/games/xbox/index.html
grep -o "clarity.ms/tag[^\"]*" /usr/share/nginx/html/index.html | head
mount | grep -E 'nginx|html' || true
wget --header='Host: thegridnexus.com' -S -O /dev/null http://127.0.0.1/forums 2>&1 | head
wget --header='Host: thegridnexus.com' -S -O /dev/null http://127.0.0.1/games/xbox 2>&1 | head
```

**Confirmed 2026-12-15 terminal result:** running container had **no**
`build-id.txt` (SPA HTML), Clarity still `tag/'+i`, yet
`/usr/share/nginx/html/games/xbox/index.html` **existed** — a mixed/stale
tree that cannot come from a clean `6d140b1+` image build. Treat Coolify
“Building docker image completed” as untrusted until `/build-id.txt` inside
the container prints `bust=…`.

**Do this before the next deploy**
1. Coolify app → **Storages** / volumes: remove any mount on
   `/usr/share/nginx/html` (a volume keeps Nov 26 files across “new” images).
2. SSH or server terminal: `docker images | grep zwcoj7cfqzxpsli2xktdfgdn` then
   `docker rmi` every tag for that repo (or prune unused).
3. Deploy latest main with **Rebuild without cache**. Debug log must show
   `coolify-build-bust=…entrypoint-gate` and must **not** say Build step skipped.
4. After healthy: container terminal `wget -qO- http://127.0.0.1/build-id.txt`
   must show that bust; public curl must match.

**Observed failure mode (2026-12-08):** a deploy of a fresh commit SHA still logged
`Build step skipped` and rolled the site back to an image with
`last-modified: 26 Nov 2026` (e.g. `/recovery` returned **200** again). Coolify
can attach an existing image tag to a new SHA without rebuilding. Always use
**Force Rebuild**, then confirm:

```bash
curl -s https://thegridnexus.com/build-id.txt
curl -sI https://thegridnexus.com/recovery
```

`build-id.txt` must show the latest `bust=…` value from `public/build-id.txt`.
`/recovery` must be **301** → `/recover`.

### SiteOne audits
SiteOne `--http-cache-dir` can replay a poisoned cache (Dec 14–15 crawls were
byte-identical; xbox stayed 404 in the JSON while live was 200). Before any
audit crawl: rename/delete `Desktop/SiteOne-Crawler/http-client-cache`, use a
fresh cache dir, and prefer no `--remove-query-params`. Never use a cached
SiteOne JSON as the Coolify deploy gate — use `curl.exe` against
`/build-id.txt` instead.

### Do this in Coolify UI
1. Open the **cross-niche** application → **Deployments** (or **Advanced**).
2. Deploy with **Force Rebuild** enabled (wording may be “Force rebuild” /
   “Rebuild without cache”).
3. Confirm the log contains **Building new image** / Docker `RUN` steps — **not**
   “Build step skipped”.
4. After deploy, verify from a terminal:

```bash
curl -sI https://thegridnexus.com/recovery | findstr /I "HTTP/ location"
curl -sI https://thegridnexus.com/gaming/security-guides | findstr /I "HTTP/ location"
```

Expected: **301** to `/recover` and `/gaming/security` respectively.

### Optional: API force deploy
If you use a Coolify API token:

```bash
curl -H "Authorization: Bearer $COOLIFY_TOKEN" \
  "$COOLIFY_URL/api/v1/deploy?uuid=$COOLIFY_RESOURCE_UUID&force=true"
```

### Optional: wipe the bad SHA tag on the server
SSH to the Coolify host and remove the tagged image, then redeploy with force:

```bash
docker images | findstr zwcoj7cfqzxpsli2xktdfgdn
docker rmi zwcoj7cfqzxpsli2xktdfgdn:5ad580e9b3c5b6125b6e901723f15cf2e65eac8b
```

(Use the exact tag from the skip log.)

## Troubleshooting

### Build Fails with npm Errors
The Docker build uses `npm ci` with fallback to `npm install`. If both fail:
1. Check network connectivity on the deployment server
2. Try clearing Docker build cache in Coolify
3. Check npm registry status

### Site Shows Mock Data Instead of Real Content
This happens when `VITE_CONVEX_URL` is set in Coolify build env vars. The Dockerfile explicitly blanks it during build. If the site shows mock data:
1. Ensure `VITE_CONVEX_URL` is NOT set in Coolify Build Time Variables
2. Redeploy

### Convex Queries Hang on Article Pages
This happens when a stale Convex deploy key is baked into the bundle. The Dockerfile blanks `VITE_CONVEX_URL` and SafeConvexProvider disables Convex when no URL is configured. To fix:
1. Ensure `VITE_CONVEX_URL` is not set in Coolify
2. The app will use mock data until Convex is configured at runtime

### CSS Warnings During Build
You may see warnings about ambiguous `duration-[*]` classes during CSS minification. These are non-fatal and don't affect functionality.

## Security Considerations

- All client-side API keys (VITE_*) are exposed in the browser bundle by design
- Production Auth0 credentials are hardcoded in `src/lib/auth0Config.ts`
- Do NOT add new secrets to Coolify Build Time Variables - they will be exposed in Docker image metadata
- The Dockerfile explicitly unsets sensitive env vars during build to prevent Docker Scout warnings
