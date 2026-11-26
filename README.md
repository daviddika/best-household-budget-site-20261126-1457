# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/daviddika/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/daviddika/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

DompetKeluarga — Anggaran Rumah Tangga: an original household budget site for an Indonesian family that runs offline from static files. Dashboard, transactions (add/edit/delete, filter, sort), per-category budgets with progress bars, savings goals, a 6-month report with charts and CSV export, and two calculators (emergency fund and loan installments) — with real Rupiah figures, localStorage persistence, SVG charts, a month picker, and a mobile-responsive layout. No build step and no network requests at runtime.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop or phone browser.

## Files

- `app/` — the static site: `index.html`, `style.css`, `data.js` (seed figures: 66 transactions Jun–Nov 2026, budgets, savings goals), `charts.js` (SVG donut + bar builders), `views.js` (one renderer per page), `app.js` (hash router, state, forms), `calc.js` (emergency-fund + installment math)
- `main.ts` — the entry program (Node 22, stdlib only): copies `app/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the site (dashboard, transactions, report, phone-size budget page)
- `shots.json` — which view each screenshot was taken of
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny static server for local testing

---

<sub>Entered on [make.fun](https://make.fun/?ref=dika-david&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
