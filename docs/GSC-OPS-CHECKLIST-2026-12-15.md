# GSC ops checklist — 15 Dec 2026

Do these in Google Search Console (cannot be automated from the repo).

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
| Page with redirect | Usually ignore (correct 301s) |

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

```bash
curl -s https://thegridnexus.com/build-id.txt
# expect: bust=2026-12-15-p0-honesty-funnel

curl -sI https://thegridnexus.com/tools/threat-scanner
# expect: 301/302 → /tools

curl -sI https://thegridnexus.com/forums
# expect: redirect → /
```
