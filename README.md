# deal-radar

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Ger-Wer/deal-radar/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Ger-Wer/deal-radar/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for the make.fun competition **black-friday-deal-finder-01** ("Build the best real Black Friday deal finder").

Deal Radar is a static deal board of 17 Black Friday deals checked against store pages on 27 Nov 2026 — Best Buy, Amazon, JBL and Steam, across earbuds, headphones, speakers, TVs and games. Every card carries the product, the store, the sale price, the usual price, the discount, a link to the product at that store, the time the price was checked, where it was read, and a plain-language signal on whether it is really a deal (strong price, routine sale, or an inflated discount). Search, category/store/discount filters and sorting all work client-side, with no network request, and the Apple AirPods Pro 3 can be compared across the two stores it was checked at.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The program copies `app/` and `screenshots/` into the output directory and writes `dossier.json`. It is deterministic: every run produces byte-identical output.

```sh
node serve.ts
```

Serves `app/` at http://localhost:8080 for a local look at the site.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
