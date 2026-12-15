# GSC ops checklist — 15 Dec 2026

Do these in Google Search Console (cannot be automated from the repo).

## 0. Deploy gate (do this first)

Live checks after Coolify finishes the latest `main` SHA:

On **Windows PowerShell**, use `curl.exe` (plain `curl` is `Invoke-WebRequest`
and will hang asking for `Uri:`). Run these **one line at a time**:

```powershell
curl.exe -sS https://thegridnexus.com/build-id.txt
# MUST be plain text, e.g. bust=2026-12-15-gap-honesty-sitemap (or later)
# If you get HTML, the SPA fallback is wrong — do not Request indexing yet.

curl.exe -sSI https://thegridnexus.com/games/xbox
# expect HTTP 200

curl.exe -sSI https://thegridnexus.com/tools/threat-scanner
# expect 301/302 → /tools

curl.exe -sSI https://thegridnexus.com/forums
# expect redirect → /
```

**Deploy gate PASSED (2026-12-15):** live serves `bust=2026-12-15-phase2-matrix-safety`
(or later `gap-honesty-sitemap`), xbox 200, forums→/, threat-scanner→/tools, CSP present. Coolify
dual-Host orphan (`x2njvj4…`) removed — only `zwcoj7cf…` serves thegridnexus.com.
Proceed with Validate Fix + Request indexing below.

### SiteOne crawl caveat

Do **not** trust Desktop SiteOne JSON while `http-client-cache` is poisoned.
`20261214-234526` and `20261215-152554` were byte-identical replays (xbox 404,
missing CSP). Cache was renamed to `http-client-cache.BAK-20261215-poisoned`.
Re-crawl only after the deploy gate above, with a **fresh** `--http-cache-dir`
(or no cache), and preferably without `--remove-query-params` if you care about
GTM/Fonts status codes.

## 1. Export Coverage (required baseline)

Performance-only exports are insufficient. In GSC:

1. **Indexing → Pages** (Page indexing)
2. Export / screenshot counts for: Indexed, Not indexed, and each reason bucket
3. Save next to `thegridnexus.com-Performance-on-Search-2026-12-15/`

## 2. Validate Fix (stale errors)

For each issue still reported from the broken era:

| Issue | Action |
|-------|--------|
| Server error (5xx) | Pages → issue → **Validate Fix** |
| Redirect error | Validate Fix |
| Not found (404) | Validate Fix |
| Duplicate without user-selected canonical | Validate Fix |
| Page with redirect | **Ignore** when 301 is intentional (see §2b) |
| Excluded by ‘noindex’ tag | **Only** if live HTML is now `index,follow` (see §2a) |

### 2a. “Excluded by noindex” — triage (Dec 15 examples)

| URL | Live robots (now) | Action |
|-----|-------------------|--------|
| `/pillar/gaming-security` | `index, follow` + in sitemap | **Validate Fix**, then Request indexing (money hub) |
| `/article/vpn-gaming-security-latency-test-2026` | `noindex, follow` (off-niche demotion in `scripts/lib/off-niche-articles.mjs`) | **Do nothing** — exclusion is correct; do not request indexing |

Rule: if View Source still shows `noindex`, leave it. If it shows `index, follow`, Validate Fix.

### 2b. “Page with redirect” — triage (Dec 15 examples)

Google lists the **source** URL that 301s; it indexes the **destination** instead.
That is usually healthy. Do **not** Validate Fix for correct permanent redirects.

| Source URL in GSC | Live behavior | Action |
|-------------------|---------------|--------|
| `https://www.thegridnexus.com/` | 301 → `https://thegridnexus.com/` | Ignore (canonical host) |
| `http://thegridnexus.com/…` | 301 → `https://…` | Ignore (HTTPS upgrade) |
| `/tech/<slug>` | 301 → `/article/<slug>` | Ignore (legacy niche path) |
| `/article/…/` (trailing slash) | 301 → slashless canonical | Ignore |
| `/blog?q=…` | HTTPS + canonical `/blog` | Ignore (query variant) |

Only investigate “Page with redirect” if the chain is a **loop**, **soft 404**, or lands on an unexpected host.

## 3. Request indexing — money URLs only

URL Inspection → Request indexing **once** each:

1. `https://thegridnexus.com/recover`
2. `https://thegridnexus.com/games`
3. `https://thegridnexus.com/safety`
4. `https://thegridnexus.com/threats`
5. `https://thegridnexus.com/article/steam-api-trade-scam-cs2-skins`
6. `https://thegridnexus.com/article/ultimate-guide-improve-security-online-gaming`

Do **not** bulk-request the whole sitemap. Do **not** request noindex / demoted URLs.

## 4. After deploy of P0 honesty commit

Confirm live:

```powershell
curl.exe -sS https://thegridnexus.com/build-id.txt
# expect: bust=2026-12-15-phase2-matrix-safety (or later)

curl.exe -sSI https://thegridnexus.com/tools/threat-scanner
# expect: 301/302 → /tools

curl.exe -sSI https://thegridnexus.com/forums
# expect: redirect → /
```

Optionally also Request indexing once for
`https://thegridnexus.com/games/overwatch-2` (smoke-test a new grade URL).
