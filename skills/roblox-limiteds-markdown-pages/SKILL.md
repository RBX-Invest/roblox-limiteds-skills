---
name: roblox-limiteds-markdown-pages
description: Fetch any RBX Invest item, creator, player, article or key site page as a Markdown document with a YAML front matter of Roblox Limited figures (RAP, lowest resale price, quantities), by appending .md to the path or sending Accept text/markdown. No key needed.
---

# Roblox Limiteds Markdown Pages from RBX Invest

Use this skill when you need the figures for a specific Roblox Limited, UGC
creator or collector, or a site-wide page, and you would rather read a document
than call a tool. Every item, creator, player and article page on
https://rbxinvest.com has a Markdown twin, and so do the key site pages.

## Two ways to ask

Both return the same document.

```
# 1. append .md to the path
curl https://rbxinvest.com/item/1365767.md

# 2. send an Accept header
curl -H 'Accept: text/markdown' https://rbxinvest.com/item/1365767
```

Header negotiation works on `/item/:assetId`, `/creator/:creatorId`,
`/player/:userId` and `/articles/:slug`, which are generated per request. The
fixed site pages are written at build time, so for those use the `.md` path.
Every HTML page that has a twin names it in a
`<link rel="alternate" type="text/markdown">` tag.

## What has a twin

| Path | Returns |
|---|---|
| `/item/{assetId}.md` | One Limited: RAP, lowest resale price, total quantity, copies remaining, favourites, creator, collections, links to related items |
| `/creator/{creatorId}.md` | One creator: catalog value, item count, the tracked Limiteds they made. A creator whose Roblox account is gone keeps its page, with `account_status: deleted` in the front matter |
| `/player/{userId}.md` | One public portfolio: totals and most valuable positions |
| `/articles/{slug}.md` | One article: front matter (title, category, tags, author, dates) then the full body as Markdown |
| `/index.md` | The home page |
| `/items.md`, `/creators.md`, `/players.md` | The three leaderboards |
| `/deals.md` | Limiteds currently listed below RAP |
| `/new-ugc-limiteds.md` | Recent UGC Limited releases |
| `/community-favorites.md` | Most-held items and creators |
| `/market-data.md` | Market value, supply, marketplace sales and release cohorts |
| `/articles.md`, `/about.md`, `/membership.md`, `/search.md`, `/resell.md`, `/terms.md`, `/privacy.md` | The remaining fixed pages |
| `/llms.txt` | The site index: what the platform is, its vocabulary, and links to key pages, articles, top items, creators and players |
| `/llms-full.txt` | Every key page and every article as Markdown, in one document |
| `/feed.xml` | RSS 2.0 of the latest articles with full text |

Collection pages are HTML only.

## What a document looks like

Each document opens with a YAML front matter block of unformatted figures
(`rap`, `lowest_resale_price`, `total_quantity`, `currency: ROBUX`,
`data_as_of`) plus the canonical `url`, then prose, then link lists into
sibling items, price neighbours and the collections the item belongs to. The
links point at `.md` paths, so an agent can walk the catalog without a search
index. Cite the canonical `url` from the front matter, not the `.md` path.

## Response headers

- `x-markdown-tokens`: estimated token count of the body. Send a `HEAD`
  request to read it before downloading the document.
- `vary: Accept`: the same URL can answer with HTML or Markdown.
- `x-robots-tag: noindex`: aimed at search crawlers. Fetching these documents
  is the intended use.

## Errors and the one trap

An id that names no tracked item, creator or player, or a slug that names no
published article, returns `404` with a plain-text body. A `.md` path outside
those routes that has no twin (a collection, a typo) falls through to the
single-page app and answers `200` with HTML. Always check that the content
type is `text/markdown` before treating a body as a document.

## Vocabulary

RAP is Roblox's recent average price, a trailing average and not a quote. The
lowest resale listing is the price a buyer pays today. All figures are in
Robux. Reselling nets the seller 70% of the price on a classic Limited and 50%
on a UGC Limited.

## Scope

Public analytics only. No account or portfolio data for signed-in users is
served here, and a player who hides their portfolio is hidden from this too.
For filtering and ranking rather than reading, use the MCP server described by
the `roblox-limiteds-market-data` skill in this index.
