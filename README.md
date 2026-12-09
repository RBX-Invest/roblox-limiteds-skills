# Roblox Limiteds skills by RBX Invest

Use RBX Invest’s public Roblox Limiteds data in a skills-compatible assistant. Both skills are read-only and work without an API key.

| Skill | What you can ask |
| --- | --- |
| [Roblox Limiteds market data](skills/roblox-limiteds-market-data/SKILL.md) | “Which UGC Limiteds under 1,000 Robux are listed below recent average price? Check their recent sales and link each item.” |
| [Roblox Limiteds Markdown pages](skills/roblox-limiteds-markdown-pages/SKILL.md) | “Read the Roblox Limited at asset ID 1365767. Give me its lowest listing, supply, and data timestamp with a link to the item page.” |

## Install

```sh
npx skills add RBX-Invest/roblox-limiteds-skills
```

To choose one skill, add `--skill roblox-limiteds-market-data` or `--skill roblox-limiteds-markdown-pages`.

## Sources

The guides are published by RBX Invest. See the [public skill index](https://rbxinvest.com/.well-known/agent-skills/index.json), [API documentation](https://rbxinvest.com/api), and [data reuse terms](https://rbxinvest.com/terms#data-use).

Maintainers can run `node scripts/refresh.mjs` to update the guides from the public index. The script verifies each download against its published digest before writing the directory copies.

RBX Invest is independent of Roblox Corporation.
