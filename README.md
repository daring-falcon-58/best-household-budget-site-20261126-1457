# Rumah Tangga — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/daring-falcon-58/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/daring-falcon-58/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

[View the bounty on make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457)

![offline](https://img.shields.io/badge/offline-zero%20network%20requests-brightgreen)
![vanilla](https://img.shields.io/badge/vanilla%20JS-no%20framework-blue)
![storage](https://img.shields.io/badge/storage-localStorage%20only-orange)

## Methodology (how the numbers are made)

The site ships with one example household — a family of three, November 2026 — so every figure on screen is real and checkable, not placeholder text.

- **Month totals (November 2026):** income Rp 10.050.000 (salary 8.500.000 + freelance 1.200.000 + sale of a used bicycle 350.000) over 3 income records; spending Rp 6.820.000 over 18 expense records in 7 categories; saved Rp 3.230.000; savings rate 32% (3.230.000 / 10.050.000).
- **Category verdicts:** spent vs monthly budget per category. Under 80% = Aman, 80–100% = Hampir habis, over 100% = Lewat batas. Budgets total Rp 8.600.000. In the seed month 4 categories sit at or past 80% (Perumahan 100% — exactly at its 2.500.000 limit; Utilitas 90%; Belanja 84%; Makan di luar 81%) and none is over.
- **Bills:** 7 recurring bills, Rp 4.830.000 due in November; 5 paid (Rp 3.580.000), 2 unpaid (kartu kredit 750.000 due day 28; SPP sekolah 500.000 due day 30). A bill counts as overdue when unpaid and its due day has passed in the current month.
- **Goals:** months-to-finish = ceil((target − saved) / monthly surplus), with the surplus being this month's saved amount (Rp 3.230.000). Dana darurat 12.400.000/20.000.000 (62%, ~3 months); Liburan keluarga 2.750.000/6.000.000 (46%, ~2 months); Laptop baru 3.200.000/9.000.000 (36%, ~2 months).
- **Reports:** closed months June–October 2026 are summary-only (income 9.700.000–10.100.000, spending 7.750.000–8.400.000, rates 17–20%); November is computed live from the recorded transactions.
- **Persistence:** every change (add/edit/delete transaction, budget limit, bill status, goal funding) writes to `localStorage` (`rumah-tangga-v1`) and survives reloads. "Kembalikan contoh keluarga" restores the seed household exactly.
- **No network, no framework:** vanilla HTML/CSS/JS, system fonts, canvas charts drawn by hand. First load is 6 files (index.html, styles.css, main.js, data.js, views.js, charts.js). The only absolute URL anywhere in `app/` is the `www.w3.org/2000/svg` namespace string inside the data-URI favicon — a namespace identifier, never fetched.

## What it is

A complete household budget site with six sections, each reached by a link in the top nav (hash routes):

| Section | Tools (all working) |
|---|---|
| Dasbor | Income / spent / saved / savings-rate cards, over-budget alert, 6-month income-vs-spending bar chart (canvas), spending-by-category donut (canvas), unpaid bills, goal progress |
| Transaksi | Add / edit / delete entries; search by description; filter by category and type; month totals; export month as CSV |
| Kategori | Monthly budget limit per category, editable in place; spent-vs-budget bars (green under 80%, amber 80–100%, red over); over-budget count |
| Tagihan | Recurring bills with due day; mark paid/unpaid; overdue flagged; add/remove bills |
| Target | Savings goals with progress bars; add money; months-to-finish from current surplus; add/delete goals |
| Laporan | 6-month income/spending/saved/rate table; per-category totals with budget verdicts; export all as CSV; reset to the example household |

## Verification (this build, run locally)

- **Interaction test** (`hh-test.mjs` in the workdir, fresh script): 37 checks, all PASS, driven in headless Chrome — dashboard figures, add/edit/delete transaction, search and filters, category budget edit, bill toggle, goal funding, overdue flag on an early-due bill, report table, localStorage persistence across reload, reset restores the seed. Console clean, no failed requests. (Two first-run failures were test-script bugs — a wrong button selector and a check on the wrong page — fixed in the script, not the site; the site code needed no change for them.)
- **Screenshots:** 4 real renders, each under 256 KiB — dashboard, transactions, categories at 1280×800; bills at 390×844 (phone). See `shots.json`.
- **Determinism:** two `main.ts` runs into different output dirs are byte-identical (`diff -r` clean).
- **Dossier:** 465,283 bytes (cap 1.5 MiB); source text 49,594 bytes (cap 163,840). First load: 6 files, 15,416 bytes gzip-9 (48,570 raw). `main.ts` refuses to write a dossier when a gate cap is breached (screenshot count/size, app file count/bytes, index.html size).
- **No network:** no `http(s)` URL, `fetch`, XHR or WebSocket in `app/` — except the SVG namespace string in the favicon noted above.

## Structure (one job per file)

- `app/index.html` — page shell: header, six-link nav, footer.
- `app/styles.css` — the whole look (warm paper, deep green, amber accents; phone layout under 760 px).
- `app/data.js` — seed household, localStorage state, and the arithmetic (totals, per-category spend, history, bills, goals, CSV).
- `app/charts.js` — canvas bar chart and donut, drawn from data only.
- `app/views.js` — one render function per section, returning HTML.
- `app/main.js` — hash routing, event delegation, forms, persistence glue.
- `main.ts` — entrypoint: gate checks, copies `app/` + `screenshots/`, writes `dossier.json` via `vendor/makefun-frontend.ts`.
- `serve.ts` — local test server only (`node serve.ts` → http://localhost:8080).
- `screenshots/` — 4 renders of the site's own code (see `shots.json`).
- `vendor/makefun-frontend.ts` — the kit's dossier library, copied unchanged.

## Run it

```sh
node serve.ts        # open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

## License

MIT — see `LICENSE`.
