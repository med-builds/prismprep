# Performance release checks

Run the same suite as CI using Node 24:

```sh
npm ci
npm run build
npm ci --prefix scripts/performance
npm --prefix scripts/performance exec -- playwright install chromium
npm --prefix scripts/performance test
```

The suite serves actual production HTML, JS, fonts and compressed public
snapshots on loopback, with the production CSP. It uses the public catalogue
without learner credentials or remote mutations. The two test-only dependencies
are isolated here; the deployed Angular application does not carry them.

- Three fresh mobile contexts measure full search rendering (4× simulated CPU),
  article opening and category navigation. Desktop/tablet check the same
  important controls. Search must retain every match without mounting cards
  until opened; the first bookmark click must work; reader close restores the
  previous position/note; the catalogue revision must prevent duplicate full
  downloads; article reads must fetch only the selected body.
- Returning learners must retain the original server shell on both a direct
  category and the homepage, preserving pinned categories, progress, shuffled
  order, bookmarks and notes.
- Lighthouse runs three sequential cold navigations on the home, Java and
  Git Deep Dive routes with standard simulated mobile settings. Every raw
  JSON/HTML report, CPU benchmark, median and budget failure is saved under
  `test-results/performance/`. The standard four categories are measured.
- **100 is the performance target**, not a promise that a single shared CI
  runner always scores 100. The regression gate requires median performance
  ≥90, LCP ≤2.5 s, TBT ≤600 ms, CLS ≤0.1, other standard audit medians 100,
  a 270 KiB cold first-party JavaScript transfer budget for the home and Java study pages,
  and the interaction budgets defined in the test. The gate uses the median,
  not the fastest run. These deliberately conservative safety thresholds can
  be tightened when the multi-run baseline demonstrates the margin.

Optional environment variables: `PRISM_BASE_URL` for a deployed public URL
(runs against a real CDN, so do not compare its timings directly with loopback),
`PRISM_BUILD_DIR` for another production build, `PRISM_MODE=flows` or
`lighthouse` for individual diagnostic passes, `PRISM_RUNS` (odd integer ≥3),
`PRISM_REPORT_DIR` and `CHROME_PATH` to use a locally installed browser.
`PRISM_CHROME_FLAGS` is reserved for constrained test environments only.

Reference: [Lighthouse performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring),
[Lighthouse throttling](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md),
[Playwright CI](https://playwright.dev/docs/ci).
