# Coolify Traefik Labels — ACTIVE REDIRECT LOOP FIX

**Confirmed loop source:** Coolify Traefik proxy, not app code.

## Apply this in Coolify UI
1. Open Coolify → **cross-niche** (`zwcoj7cfqzxpsli2xktdfgdn`) → **Advanced** / labels.
2. HTTP routers must use **gzip-sse** (not `redirect-to-https`):
   - `traefik.http.routers.http-0-zwcoj7cfqzxpsli2xktdfgdn.middlewares=gzip-sse`
   - `traefik.http.routers.http-1-zwcoj7cfqzxpsli2xktdfgdn.middlewares=gzip-sse`
3. Do **not** re-add:
   - `traefik.http.middlewares.redirect-to-https.redirectscheme.scheme=https`
4. Keep:
   - `traefik.http.middlewares.gzip-sse.compress.excludedcontenttypes=text/event-stream`
5. Save and redeploy only if labels drifted. (Server was patched 2026-12-15.)

**Do not** revive the old app uuid `x2njvj4owio2rehys3l97m81` or give it
`thegridnexus.com` again — dual Host rules caused the Nov-26 “rollback” loop.

## Why
Cloudflare Flexible sends HTTPS requests to origin as HTTP on port 80. If Traefik redirects that back to HTTPS, it loops forever. Use `gzip` instead so Traefik passes requests through; nginx handles direct-origin HTTP→HTTPS only when `CF-Ray` is absent.

## Verify after deploy
- `https://thegridnexus.com/` should return `200`
- `https://www.thegridnexus.com/` should return single `301` to non-www, then `200`
- No `ERR_TOO_MANY_REDIRECTS`
