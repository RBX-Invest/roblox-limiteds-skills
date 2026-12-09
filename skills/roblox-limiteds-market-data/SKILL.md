---
name: roblox-limiteds-market-data
description: Answer questions about the Roblox Limiteds market (RAP, resale prices, deals below RAP, new UGC releases, creators, portfolios, market cap, sales and claims, collections, how a beginner gets started) and about the RBX Invest site itself using the RBX Invest MCP server at https://rbxinvest.com/mcp. No key, no registration, read-only.
---

# Roblox Limiteds Market Data from RBX Invest

Use this skill when a question is about Roblox Limiteds: what an item is worth,
whether something is a deal, which creators release profitable items, what a
collector holds, how big the market is, or how someone new to Roblox gets
started. RBX Invest tracks every Roblox
Limited (classic and UGC) and publishes the figures as MCP tools.

## Connect

The server is a remote MCP server over Streamable HTTP. There is nothing to
install and no credential to send.

```
POST https://rbxinvest.com/mcp
Content-Type: application/json

{"jsonrpc":"2.0","id":1,"method":"tools/list"}
```

It answers protocol revision 2026-07-28 and the older `initialize` handshake
revisions back to 2025-03-26, so any MCP client that can add a remote server
by URL can use it.

## Vocabulary

- **RAP** is Roblox's recent average price for an item. It is a trailing
  average, not a quote. The lowest current resale listing is the number that
  matters for buying today.
- **Classic Limited** is an item Roblox itself released. **UGC Limited** is one
  a community creator released. Reselling nets the seller 70% of the sale price
  on a classic and 50% on a UGC Limited.
- **Item score** is a predicted profit per day. **Creator profit chance** is
  how often that creator's past releases became profitable. Both are estimates
  from past releases, not promises.
- All prices are in Robux.

## Which tool to call

| Question | Tool |
|---|---|
| Find an item by name, or rank the whole catalog | `search_items` (`query`, `sort`, `filters`, `item_type`, `asset_type`, `availability`, `resellable`, `forty_eligible`) |
| Everything about one item | `get_item_details` (needs a numeric `asset_id`; get it from `search_items`) |
| Several known items at once (compare, refresh a watchlist) | `get_items` (`asset_ids`: up to 200) |
| What is underpriced right now | `find_deals` (`type`, `min_discount_pct`, `min_rap`, `min_price`, `max_price`, `sort`, `page`) |
| Recent UGC releases | `get_new_limiteds` (`max_age_days`, `resellable_only`, `hide_free`, `query`, `sort`, `page`) |
| One creator's track record | `get_creator` (`name` or `creator_id`) |
| Rank creators | `rank_creators` (`sort`, `query`, `offset`, `limit`) |
| Biggest tracked portfolios | `rank_players` (`metric`: value, copies, items or sponsor; `offset`, `limit`) |
| What one collector holds | `get_player_holdings` (needs `roblox_user_id`; get it from `rank_players`) |
| Most-held items and creators | `get_community_holdings` (`kind`, `sort`, `query`) |
| Guides and market reports | `find_articles` (`query`, `category`) |
| How to get started or get better, by experience level: what a Limited is, a first flip, scaling up reselling, tools for daily traders | `get_started_guide` (`level`: 1 to 5, or `step`: 1, 2 or 3 for the beginner steps; omit both for the overview and a glossary) |
| Market totals | `get_market_stats` (no arguments) |
| Market size over time | `get_market_cap` (`days`: 30, 90, 182, 365 or 9999; `creator_id` for one creator) |
| UGC creator market share, issued copies, resale prices, growth and trading totals | `get_market_creator_stats` |
| Sales and free claims over a period, against the period before | `get_market_activity` (`days`, `creator_id`) |
| How fast new UGC releases get claimed | `get_release_cohorts` (`months`, `grain`: week or month, `creator_id`) |
| What tracked collectors hold, over time | `get_community_market_history` (`days`) |
| One curated collection (Dominus, UGC hats, cheap Limiteds...) | `get_collection` (`slug`, from `find_page`; `sort`, `page`) |
| Which page covers something; the data-use terms; how to support the site | `find_page` (`query`) |
| What a figure, column, label or badge on the site means and how it is worked out | `explain_term` (`query`) |
| What RBX Invest costs, and whether it is free right now | `get_membership` (no arguments) |
| How the Reseller Terminal page works (filters, views, card numbers) | `resell_guide` (`topic`) |

Every list tool reports the total that matched. Ask for big pages rather than
many small ones: `limit` goes up to 100 (200 for `find_deals` and
`get_new_limiteds`), `offset` up to 10,000, and `page` up to 100 on the two
feeds. Each call recomputes the board whatever its size, so fewer, larger calls
are the cheap way through a list. Look known items up with `get_items`, and for
every item in the catalog download https://rbxinvest.com/catalog.json, one JSON
file rebuilt on every deploy.

## Reading the answers

- `search_items` sorts: size (`rap`, `totalValue`, `price`, `copies`,
  `copiesLeft`, `percentRemaining`, `percentSold`, `score`), movement
  (`growth1d/7d/14d/30d/all` in percent, `growthRs1d/7d/14d/30d/all` in Robux) and
  trading (`volume1d/7d/14d/30d` sales, `salesTotal1d/7d/14d/30d` Robux moved). Only
  items that sold inside a window have a movement figure for it.
- `filters` on `search_items` is an array of `{metric, min, max}` ranges ANDed
  together, each in the unit its metric is shown in. An item with no value for
  a bounded metric is excluded.
- `availability` on `search_items` is the sale status: `for_sale` (the creator
  still sells new copies), `resale_only`, `off_sale` or `sold_out`. Every row
  carries its `sales_status`. `resellable` and `forty_eligible` are yes/no
  filters; omit them for both.
- `get_membership` reads live whether the site is free right now
  (`free_right_now`). When it is, say so first: the tier prices apply only
  after the free period ends.
- `get_community_market_history` moves when members join as well as when
  prices move. Compare `members_at_start` with `members` before calling a
  change growth.
- In `get_item_details`, `sales_history` is the item's recorded trading
  history. A sale is a trade priced above 0 (free claims are excluded); on UGC
  it includes copies bought from the creator. `high`/`low` are daily averages,
  and when `records_start_at_archive_floor` is true the first date is where the
  archive begins (Nov 2022), not when the item first sold.
- In `get_item_details`, read `creator_still_selling` rather than
  `copies_remaining` to answer "can I still buy one at the original price".
  Stock left does not mean it is on sale.
- A creator with too few releases comes back unrated. Treat that as unknown,
  not as bad.
- `rank_players` and `get_market_stats` cover people who linked a Roblox
  account on RBX Invest, not every Roblox player. A rank from them is a rank on
  that board, not a global one.
- A player who set their inventory private comes back marked private rather
  than empty.
- `get_started_guide` is RBX Invest's Get Started guide. It has one guide per
  experience level (1 knows nothing about Roblox, 5 trades every day) and
  three beginner steps that levels 1 and 2 lead into. Pick the level that fits
  the person, or ask them. Cite a level or step as
  `https://rbxinvest.com/get-started/...` using the `url` it returns; each
  section's `url` jumps straight to that part of the page.
- One `find_articles` search returning nothing is usually a vocabulary miss.
  Try the words the site would use (RAP, Limited, resale, DevEx) before
  concluding the topic is not covered.

## Citing

Reusing what these tools return is covered by RBX Invest's data-use terms:
`find_page` with the query "data use" returns them in full (credit is
required, and commercial use needs a license).

Cite item pages as `https://rbxinvest.com/item/{asset_id}`, creators as
`https://rbxinvest.com/creator/{creator_id}` and players as
`https://rbxinvest.com/player/{roblox_user_id}`. The same pages are available
as Markdown documents; see the `roblox-limiteds-markdown-pages` skill in this index.

## Scope

Read-only public analytics. The server cannot trade, list, reprice or see any
account's portfolio, and there is no write tool. RBX Invest is independent and
has no affiliation with Roblox Corporation.
