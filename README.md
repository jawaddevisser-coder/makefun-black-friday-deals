# Deal Patrol — Black Friday 2026

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/jawaddevisser-coder/makefun-black-friday-deals/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/jawaddevisser-coder/makefun-black-friday-deals/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static Black Friday deal finder: **25 deals** across TVs, audio, computing, gaming, home, kitchen, toys and fashion, each price checked on Friday, Nov 27, 2026 — on the store's own product page or in a deals source that names the store. Every deal shows its store, sale price, usual price, discount, check time, source, and an honest verdict (new low / strong price / routine sale, with the evidence).

Search and filters work: free-text search, category, store, minimum discount, sorting (biggest discount, biggest dollar saving, lowest price, new lows first), and a "new lows only" toggle. Filter state lives in the URL, so a filtered view can be shared. The layout adapts to phones.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`, the kit's copy, unchanged).

## License

MIT — see `LICENSE`.
