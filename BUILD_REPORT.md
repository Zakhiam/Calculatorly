# Calculatorly v3 — Build Report

Date: 2026-11-25
Working copy: `~/workspace/builds/calculatorly-v3/` (copy of calculatorly-v2; the v2 tree and the original were not touched — verified by `diff -rq`, see "Scope proof" below).
English root only. The 31 language trees are byte-identical to v2 (diff count: 0 files).

This report replaces the partial report left by the previous (errored) build run. It covers: what was already on disk, what this run test-verified, what this run built, and the integration this run completed.

## What was already there (built by the previous run, NOT yet test-verified)

11 tool pages and 3 guide pages existed on disk, with their engines appended to the stage files:

- Money (`assets/js/engines-s1.js`): `money/boat-loan-calculator` (engine `boat-loan`), `money/savings-bond-calculator` (`savings-bond`), `money/self-employed-mortgage-calculator` (`self-employed-mortgage`)
- Math (`engines-s1.js` / `engines-s4.js`): `math/simplify-calculator` (`simplify`), `math/graph-shading-calculator` (`graph-shading`), `math/x-axis-reflection-calculator` (`x-axis-reflection`)
- Health (`engines-s2.js`): `health/baby-age-calculator` (`baby-age`), `health/child-bmi-calculator` (`child-bmi`), `health/body-type-calculator` (`body-type`)
- Everyday (`engines-s3.js`): `everyday/dog-age-calculator` (`dog-age`)
- Date & Time (`engines-s3.js`): `date-time/moon-phase-calculator` (`moon-phase`)
- Guides: `guides/savings-bond-guide`, `guides/graphing-inequalities-guide`, `guides/baby-milestones-guide`

Not done by the previous run: no sitemap entries (sitemap was still 226), no hub cards, no cross-links, and no executed test verification.

## Test verification of the 11 existing tools (this run)

Method: the real engines were executed in Node (core `calculatorly.js` + all stage engine files loaded with DOM stubs), running **each page's own `tool-config` tests exactly as the page's live `runTests()` does** (same compute/format/state comparison), plus a render smoke test per engine (render called against stub elements). All 6 JS files pass `node --check`.

**Result: 76 of 76 executed tests PASS, 0 failed. 11 of 11 render smoke tests PASS. No tool needed a fix.**

### Full executed test table (expected vs actual, as run)

| Tool | Case | Expected | Actual | Result |
|---|---|---|---|---|
| boat-loan | 35,000 boat, 5,000 down, 5y at 8% (= $30,000 loan) | 608.29 | 608.29 | PASS |
| boat-loan | 20,000, nothing down, 4y at 0% | 416.67 | 416.67 | PASS |
| boat-loan | 60,000, 10,000 down, 10y at 6% | 555.10 | 555.10 | PASS |
| boat-loan | Down payment equal to price | State: invalid | State: invalid | PASS |
| boat-loan | Price left blank | State: empty | State: empty | PASS |
| savings-bond | Series I: 1,000 at 5.00% for 1 year | 1,050.63 | 1,050.63 | PASS |
| savings-bond | Series EE: 100 at 2.00% for 1 year | 102.01 | 102.01 | PASS |
| savings-bond | Series EE: 500 at 1.00% for 20y — doubling guarantee | 1,000.00 | 1,000.00 | PASS |
| savings-bond | Series EE: 1,000 at 2.50% for 20y — guarantee beats rate | 2,000.00 | 2,000.00 | PASS |
| savings-bond | Series I: 500 at 3.50% for 10 years | 707.39 | 707.39 | PASS |
| savings-bond | Years 1.3 (not whole half-years) | State: invalid | State: invalid | PASS |
| savings-bond | Amount left blank | State: empty | State: empty | PASS |
| self-employed-mortgage | 400k home, 80k down, 120k income, 400 debts, 6.5%, 30y | 2,022.62 | 2,022.62 | PASS |
| self-employed-mortgage | 300k home, 60k down, 90k income, 200 debts, 7%, 30y | 1,596.73 | 1,596.73 | PASS |
| self-employed-mortgage | 500k home, 50k down, 80k income, 600 debts, 7.5%, 30y | 3,146.47 | 3,146.47 | PASS |
| self-employed-mortgage | Down payment equal to price | State: invalid | State: invalid | PASS |
| self-employed-mortgage | Income left blank | State: empty | State: empty | PASS |
| simplify | Fraction 36/48 | 3/4 | 3/4 | PASS |
| simplify | Mixed number 7/4 | 1 3/4 | 1 3/4 | PASS |
| simplify | Mixed number 36/48 (proper after reducing) | 3/4 | 3/4 | PASS |
| simplify | Ratio 12:18 | 2:3 | 2:3 | PASS |
| simplify | Ratio with decimals 0.5:1.5 | 1:3 | 1:3 | PASS |
| simplify | Algebra 2x+3x | 5x | 5x | PASS |
| simplify | Algebra fraction 6x/9 | 2x/3 | 2x/3 | PASS |
| simplify | Algebra unlike terms 3x+2y | 3x + 2y | 3x + 2y | PASS |
| simplify | 1/0 | State: invalid | State: invalid | PASS |
| simplify | Expression left blank | State: empty | State: empty | PASS |
| graph-shading | Slope 2, intercept 1, greater than | y > 2x + 1 | y > 2x + 1 | PASS |
| graph-shading | Slope 1, intercept 0, greater than | y > x | y > x | PASS |
| graph-shading | Slope 0, intercept 3, ≤ | y ≤ 3 | y ≤ 3 | PASS |
| graph-shading | Slope −1, intercept 2, ≥ | y ≥ -x + 2 | y ≥ -x + 2 | PASS |
| graph-shading | Slope 0.5, intercept −1, less than | y < 0.5x - 1 | y < 0.5x - 1 | PASS |
| graph-shading | Slope −2, intercept 4, ≥ | y ≥ -2x + 4 | y ≥ -2x + 4 | PASS |
| graph-shading | Slope left blank | State: empty | State: empty | PASS |
| x-axis-reflection | (3, −2) across x-axis | (3, 2) | (3, 2) | PASS |
| x-axis-reflection | (3, −2) across y-axis | (-3, -2) | (-3, -2) | PASS |
| x-axis-reflection | (3, −2) through origin | (-3, 2) | (-3, 2) | PASS |
| x-axis-reflection | (1, 2), (−3, 4) across x-axis | (1, -2); (-3, -4) | (1, -2); (-3, -4) | PASS |
| x-axis-reflection | (1.5, −2.5) across x-axis | (1.5, 2.5) | (1.5, 2.5) | PASS |
| x-axis-reflection | (0, 0), (−4, −3) across x-axis | (0, 0); (-4, 3) | (0, 0); (-4, 3) | PASS |
| x-axis-reflection | Unreadable point "abc" | State: invalid | State: invalid | PASS |
| x-axis-reflection | Points left blank | State: empty | State: empty | PASS |
| baby-age | Born 2024-03-10, age on 2026-01-15 | 1 year, 10 months, 5 days | 1 year, 10 months, 5 days | PASS |
| baby-age | Born 2025-06-15, age on 2026-01-15 | 7 months | 7 months | PASS |
| baby-age | Born 2026-01-01, age on 2026-01-15 | 14 days | 14 days | PASS |
| baby-age | Born and measured same day | 0 days | 0 days | PASS |
| baby-age | "Age on" before birth date | State: invalid | State: invalid | PASS |
| baby-age | Birth date left blank | State: empty | State: empty | PASS |
| child-bmi | Boy 10y0m, 140 cm, 40 kg (CDC hand-checked case) | 90th percentile (Overweight) | 90th percentile (Overweight) | PASS |
| child-bmi | Girl 8y0m, 127 cm, 25 kg | 43rd percentile (Healthy weight) | 43rd percentile (Healthy weight) | PASS |
| child-bmi | Girl 15y6m, 165 cm, 60 kg | 70th percentile (Healthy weight) | 70th percentile (Healthy weight) | PASS |
| child-bmi | Same boy, imperial (55.118 in, 88.185 lb) | 90th percentile (Overweight) | 90th percentile (Overweight) | PASS |
| child-bmi | Age under 2 (1y6m) | State: invalid | State: invalid | PASS |
| child-bmi | Weight left blank | State: empty | State: empty | PASS |
| body-type | Woman 36/26/38 in | Hourglass | Hourglass | PASS |
| body-type | Woman 34/26/40 in | Pear | Pear | PASS |
| body-type | Woman 38/30/34 in | Inverted triangle | Inverted triangle | PASS |
| body-type | Woman 34/30/35 in | Rectangle | Rectangle | PASS |
| body-type | Woman 38/36/40 in | Apple | Apple | PASS |
| body-type | Man chest 42, waist 34 in | Inverted triangle | Inverted triangle | PASS |
| body-type | Man chest 36, waist 36 in | Rectangle | Rectangle | PASS |
| body-type | Woman in cm (91.44/66.04/96.52) | Hourglass | Hourglass | PASS |
| body-type | Hip left blank | State: empty | State: empty | PASS |
| dog-age | Age 5, medium — log formula | 57 | 57 | PASS |
| dog-age | Age 2, large — log formula | 42 | 42 | PASS |
| dog-age | Age 10, medium — log formula | 68 | 68 | PASS |
| dog-age | Age 1, small — first year | 31 | 31 | PASS |
| dog-age | Puppy 0.5, small — size table | 8 | 8 | PASS |
| dog-age | Age left blank | State: empty | State: empty | PASS |
| moon-phase | 6 Jan 2000 — epoch new moon | New Moon | New Moon | PASS |
| moon-phase | 21 Jan 2000 — full moon (lunar eclipse) | Full Moon | Full Moon | PASS |
| moon-phase | 13 Jan 2000 — first quarter | First Quarter | First Quarter | PASS |
| moon-phase | 15 Jan 2026 — waning crescent | Waning Crescent | Waning Crescent | PASS |
| moon-phase | 25 Nov 2026 — full moon | Full Moon | Full Moon | PASS |
| moon-phase | 3 Jan 2026 — full moon | Full Moon | Full Moon | PASS |
| moon-phase | No date picked | State: empty | State: empty | PASS |

### Independent anchor checks (computed outside the engines, in Python)

- **Boat loan anchor** — $30,000 principal, 8%, 5y: PMT = 30000·r/(1−(1+r)^−60), r = 0.08/12 → **608.29**. Engine: 608.29. MATCH.
- **Simplify anchor** — 36/48, gcd 12 → **3/4**. Engine: 3/4. MATCH.
- **Reflection anchor** — (3, −2) over the x-axis flips y only → **(3, 2)**. Engine: (3, 2). MATCH.
- **Dog-age anchor** — 16·ln(5)+31 = 56.75 → **57**. Engine: 57. MATCH.
- **Moon-phase anchor** — 2000-01-06 is the synodic epoch new moon → **New Moon**. Engine: New Moon. MATCH.
- **CDC LMS child-BMI case (hand-computed)** — Boy, 120 months, 140 cm, 40 kg: BMI = 40/1.40² = 20.408. With the published CDC LMS row (boys, mid-month 120.5: L = −1.6338, M = 16.8776, S = 0.12662): Z = ((BMI/M)^L − 1)/(L·S) = 1.2897 → percentile Φ(Z) = 90.1 → **90th percentile, Overweight** (85th–<95th band). Engine (full CDC bmiagerev table embedded, N+0.5 mid-month row convention): Z = 1.2969, percentile 90.27 → "90th percentile (Overweight)". MATCH (same rounded percentile and category; the 0.007 Z difference is the engine's adjacent mid-month row). The engine's embedded table was spot-checked against the published CDC file (first boys row L = −2.01118, M = 16.57503, S = 0.080592 — exact).
- **I-bond semiannual compounding** — $1,000 at a constant 5.00% composite for 1 year: 1000 × 1.025² = 1,050.625 → **1,050.63** under the site's round-half-up rule. Engine: 1,050.63. MATCH. Second case: $500 at 3.50% for 10y: 500 × 1.0175²⁰ = 707.39. Engine: 707.39. MATCH.
- **EE bond case** — $100 at 2.00% for 1 year: 100 × 1.01² = **102.01**. Engine: 102.01. MATCH. The 20-year doubling-guarantee cases (500 → 1,000 at 1%; 1,000 → 2,000 at 2.5%) also pass above.
- **Self-employed mortgage DTI case** — $320,000 loan at 6.5%/30y: PMT = **2,022.62** (independent Python). Engine detail object: payment 2,022.62, front-end ratio 20.2%, back-end ratio 24.2% (both under the 28/43 guidance), max payment at the 28% front ratio = 2,800.00, max loan at that payment = 442,990.29 (PV check: 2,800 × annuity factor 158.2108 = 442,990.29). MATCH on every figure.

No failures were found, so no engine fixes were required. The harness was re-run after integration: still 76/76 PASS.

## Built in this run — 7 content pages

All mirror the site's guide/content pattern exactly (same masthead, crumbs, hub-tag, numbered sections, FAQ `<details>` mirrored in FAQPage JSON-LD, `ul.related` calculators section, footer; BreadcrumbList uses the category hub at position 2). Every page's JSON-LD parses; FAQ JSON-LD questions match the on-page `<summary>` questions exactly.

1. `health/baby-names/` — hub: the three lists, a 5-step choosing method, meaning/popularity guidance; links to all three list pages and the pregnancy/baby tools.
2. `health/baby-girl-names-with-meaning/` — **88 girl names** with meaning + origin (table row count verified: 88).
3. `health/baby-boy-names-with-meaning/` — **104 boy names** with meaning + origin (verified: 104).
4. `health/rare-baby-names/` — **67 rare names** with for/meaning/origin (verified: 67).
5. `health/meal-plans/` — full 7-day Mediterranean plan (breakfast/lunch/dinner/snack × 7 days), principles, shopping/prep method, calorie adjustment.
6. `health/workout-routines/` — 3 complete routines (gym full-body, dumbbell-only home, no-equipment walking + bodyweight), each with exercise/sets×reps/rest tables, plus a progression section.
7. `math/math-worked-examples/` — **13 fully worked problems** (fractions/ratios ×3, percentages/money ×3, algebra ×3, geometry/data ×4), every result independently computed in Python before writing (e.g. 3/8 + 5/12 = 19/24; 84/126 = 2/3; CI 1,000 × 1.05³ = 1,157.63; SD of 2,4,4,4,5,5,7,9 = 2), each with a backward check in the final step.

## Integration (this run)

- **`sitemap.xml` — 226 → 247 URLs.** All 21 new pages added with `<lastmod>2026-11-25</lastmod>`, in the file's alphabetical positions. Proof: the sitemap parses as valid XML, contains exactly 247 `<loc>` entries, and every one of the 247 URLs resolves to a real file on disk (0 missing).
- **Hub cards (+11)** in the hubs' existing curated cluster positions, heading counts bumped and verified against actual `data-tool-item` counts:
  - `money/index.html` 41 → 44: Self-Employed Mortgage (after Mortgage), Boat Loan (after Auto Loan), Savings Bond (after Savings Goal).
  - `math/index.html` 17 → 20: Simplify (after Fraction), Graph Shading (after Slope), X-Axis Reflection (after Graph Shading).
  - `health/index.html` 15 → 18: Child BMI (after BMI), Body Type (after Body Fat), Baby Age (after Pregnancy Week).
  - `everyday/index.html` 6 → 7: Dog Age (after Subnet).
  - `date-time/index.html` 8 → 9: Moon Phase (after Time Card).
- **Sibling cross-links (+8 links)** appended to the Related tools lists, same format as existing items:
  - `health/pregnancy-due-date-calculator`, `health/pregnancy-planner-calculator`, `health/pregnancy-week-calculator` → Baby Age Calculator + Baby Names.
  - `health/bmi-calculator` → Child BMI Calculator.
  - `math/fraction-calculator` → Simplify Calculator.
- **Link check:** every internal link in all 21 new pages + all 10 edited pages (5 hubs, 5 cross-linked tools) was resolved against the file tree: **534 links checked, 0 broken.**
- **Page checks:** all 21 new pages' JSON-LD blocks parse (0 bad blocks); every tool page's `tool-config` fields have a matching `id="in-…"` input (11/11 ALL wired).

## Scope proof

`diff -rq calculatorly-v2 calculatorly-v3`: exactly 21 new page directories (listed above), 15 modified files (4 stage engine files from the previous run; 5 hub indexes, 5 cross-linked pages and `sitemap.xml` from this run), and this report. **Language trees (ar…vi): 0 differing files.** Nothing outside `~/workspace/builds/calculatorly-v3/` was touched.

## Observation for the parent (not acted on — outside this run's integration list)

`guides/index.html` does not list the 3 v3 guides — but it also does not list the 3 v2 guides (dividend, dividend-tax, conception), following the v2 build's precedent of leaving the guides index untouched. If the guides index should carry cards, six guides (v2 + v3) are missing from it, with section counts to bump (Money 35, Health 10, Math 12).

---

# Calculatorly v4 — Additions Build Report (2026-11-27)

Scope: 4 new calculators added ON TOP of the v3 tree above (v3 was not yet deployed; this tree is the single deploy copy). Nothing outside `~/workspace/builds/calculatorly-v3/` was touched. The 4 calculators, each in EN + all 31 language trees = **128 new pages**:

1. `money/iul-compound-interest-calculator` (engine `iul-compound-interest`) — IUL-style illustration: contributions, index crediting with floor, cap and participation rate. Labelled on-page in the result sentence, limit note, formula section and FAQs as an **educational illustration only — no cost of insurance, fees or taxes included; not a policy quote and not insurance advice**.
2. `money/reverse-compound-interest-calculator` (engine `reverse-compound-interest`) — closed-form solve for required principal, required rate, or required time given a target future value.
3. `money/compound-interest-with-withdrawals-calculator` (engine `compound-withdrawals`) — period-by-period growth with withdrawals; reports the year the money runs out when it depletes.
4. `health/metabolic-age-calculator` (engine `metabolic-age`) — BMR via Mifflin-St Jeor, or Katch-McArdle from lean mass when a body-fat % is given; metabolic age = the age whose Mifflin-St Jeor BMR (same sex/weight/height) equals the user's BMR. The page states the method and the honest consequence: without a body-fat figure the metabolic age equals the real age by construction; it is an estimate, not a medical measurement.

All 4 engines were appended to `assets/js/engines-s1.js` in **every** tree (44 engines in that file now), with display strings localized per tree and all code values (engine keys, field ids, option values, state literals, expect values) kept in English — the v3 restore-to-EN discipline. Per-tree integration in every tree: sitemap 247 → **251** URLs; Money hub cards 44 → **47** (heading counts bumped); Health hub 18 → **19**; cross-links appended on `money/compound-interest-calculator` (+3) and `health/calorie-tdee-calculator` (+1). Localized new pages carry the full 33-link hreflang set (32 languages + x-default), copied from each tree's sibling pages. The guides hub was not changed: it lists guides only and v4 adds no guides.

## Anchor tests (hand-computed independently in Python, then executed against the real engines)

| Calculator | Anchor | Independent value | Engine |
|---|---|---|---|
| IUL | 10,000, 6% index, cap 100 / floor 0 / part 100%, 10y, no contributions | 17,908.48 | 17,908.48 — and the existing compound-interest engine gives 17,908.48 for the same case (equivalence required by the brief) |
| IUL | Cap binds: index 12%, cap 9%, 5y | 15,386.24 | 15,386.24 |
| IUL | Floor binds: index −8%, floor 0%, 5y | 10,000.00 | 10,000.00 |
| IUL | Participation 50% of 10% = 5% credited; 5,000 + 1,000/yr, 3y (hand loop 6,250 → 7,562.50 → 8,940.625) | 8,940.63 | 8,940.63 |
| Reverse | Principal for 20,000 target, 5%, 10y, monthly | 12,143.22 | 12,143.22 |
| Reverse | Principal for 10,000, 6%, 10y, annual (forward check returns exactly 10,000.00) | 5,583.95 | 5,583.95 |
| Reverse | Rate to double 10,000 → 20,000 in 10y, annual | 7.18% | 7.18% |
| Reverse | Time to double at 10%, annual (ln2/ln1.1) | 7.27 | 7.27 |
| Withdrawals | Zero withdrawal, 10,000, 5%, 10y, monthly | 16,470.09 | 16,470.09 — identical to the compound-interest engine (equivalence required by the brief) |
| Withdrawals | Withdrawal exactly eats the interest: 100,000, 6% monthly, 500/mo | 100,000.00 | 100,000.00 |
| Withdrawals | Hand loop: 5,000, 10% annual, 1,000/yr out, 3y | 3,345.00 | 3,345.00 |
| Withdrawals | Depletion: 10,000, 0%, 1,000/mo out | 0.00 (runs out month 10) | 0.00 |
| Metabolic age | BMR man 30, 80 kg, 180 cm (MSJ) | 1,780 | 1,780 (metabolic age 30) |
| Metabolic age | BMR woman 40, 65 kg, 165 cm (MSJ) | 1,320 | 1,320 (metabolic age 40) |
| Metabolic age | Man 30, 80 kg, 180 cm, 15% body fat (Katch-McArdle BMR 1,838.8) | BMR 1,839, metabolic age 18 | 1,839 / 18 |
| Metabolic age | Woman 50, 70 kg, 160 cm, 35% body fat (BMR 1,352.8) | BMR 1,353, metabolic age 37 | 1,353 / 37 |

EN executed anchor suite: **28/28 PASS** (the 16 anchors above plus default-page values and empty/invalid state cases, including IUL floor-above-cap → invalid and metabolic body-fat 90% → invalid). The same anchor expects are embedded as live known-answer tests on every page in every tree (6/6/5/6 tests per calculator = 23 per tree × 32 trees = **736 executed config tests, all PASS** — see the recheck below; number formatting is en-US in all trees, so expects are identical everywhere).

## FINAL FULL RECHECK (run after the last change, as ordered)

What was rerun, end-to-end, after every batch had finished:
1. `verify_tree.js` (the v3 QA harness: executed config tests + default-render statics + break-table + JSON-LD parse + internal link resolution) on **all 32 trees, all 133 config pages per tree = 4,256 page verifications**.
   - Result: **zero TEST, zero LINK, zero JSONLD, zero ENGINE, zero MISSING failures in any tree. Zero failures of any class on any of the 128 new pages.**
   - The only failures are STATIC/BREAK on pre-existing OLD pages v4 did not touch: `date-time/countdown-calculator` and `math/dice-random-calculator` in all 32 trees (the two pages the v3 process itself excluded as by-design — date-dependent and random-output statics), plus single leading-space STATIC diffs on old pages in hi (1), te (5) and tr (6) — a v3 localization artifact (a dropped first word left a leading space in those trees' old engine sentence strings; every number identical). These were present in the v3 tree before v4 began, in engines/pages v4 never modified. Flagged here honestly; a small separate fix pass can sync them.
2. Independent final audit script: `node --check` on all 6 JS files × 32 trees (all pass); sitemap = **251** locs in all 32 trees; Money hub = **47** `data-tool-item` and Health hub = **19** in all 32 trees (occurrence counts); all 128 new pages present; hreflang alternates = **33** on all 124 localized new pages; FAQPage JSON-LD questions AND answers match the on-page FAQ on all 128 new pages. **Problems found: 0.**
3. EN engine anchor suite re-run after the recheck: **28/28 PASS** again.

## Honest flags

- Translations are MT-assisted, not native-proofread (same standing flag as v3). A few engine display strings remain in English where the tree's own existing engines keep them in English (empty-input messages, the "Years" label and year/years plural words in several trees; fil and te keep some tool proper names in English, matching their existing pages). Batch A noted some German render sentences follow the EN fragment order and read slightly stiffly, as the existing de compound engine also does.
- The pre-existing hi/te/tr leading-space STATIC artifacts and the 2 by-design pages above are the only imperfections in the tree; none is in a v4 page, engine, hub or sitemap. **Both are resolved by the Cleanup pass below (2026-11-27), so this flag is closed.**
- Zip: `calculatorly-v4-FINAL-all-languages-2026-11-27.zip` in `~/workspace/your_files/site-builds-2026-11-27/` (full tree; supersedes the v3 FINAL zip — deploy THIS one so the single deploy carries v3 + v4 together). NOT deployed — the user deploys.

---

# Cleanup pass (safai wali pass) — 2026-11-27

Ordered by the user right after the v4 delivery, to clear the two honest-flag items above. Scope was exactly those items: no v4 page logic touched, no other site touched, nothing deployed. Backups of every edited file are in `~/workspace/builds/calculatorly-v4-work/cleanup-backup/`; the fix script is `cleanup_fix_spaces.js` in the same work folder.

## Item 1 — leading-space STATIC diffs (hi 1, te 5, tr 6 pages): FIXED

Root cause (verified against the EN engines): every EN sentence opens with a short fragment ("After a ", "The time between ", "With ", "On a ", "Over "...). The hi/te/tr localizations reorder the sentence (SOV word order), so that opening fragment is legitimately absorbed — but the localized engine string kept the join space at the very start, so the live render began with a stray space while the shipped static (correct) did not. The harness compares `trim(static)` against the raw render, so the only honest fix is in the engine string, not the static. In each of the 12 engines exactly **one leading space was removed from the sentence/legend template literal**, scoped to that engine's own block in the tree's `engines-*.js`. No number, value, wording or meaning changed — the resulting render is byte-identical to the static the site already shipped. None of the 12 diffs was a real content error; all were this same cosmetic artifact.

| # | Tree | Page | Field | Before (render) → After (= shipped static) |
|---|---|---|---|---|
| 1 | hi | everyday/tip-tax-discount-calculator | sentence | `" के बाद$10.00 छूट..."` → `"के बाद$10.00 छूट..."` |
| 2 | te | date-time/time-calculator | sentence | `" మధ్య సమయం09:30..."` → `"మధ్య సమయం09:30..."` |
| 3 | te | date-time/time-zone-calculator | legend-a | `" లో సమయంAmerica/New_York: 09:00"` → `"లో సమయంAmerica/New_York: 09:00"` |
| 4 | te | health/sleep-calculator | sentence | `" మేల్కోవడానికి07:00..."` → `"మేల్కోవడానికి07:00..."` |
| 5 | te | math/log-calculator | sentence | `" యొక్క logarithm100.00..."` → `"యొక్క logarithm100.00..."` |
| 6 | te | money/dividend-yield-calculator | sentence | `" యొక్క డివిడెండ్ 2.50..."` → `"యొక్క డివిడెండ్ 2.50..."` |
| 7 | tr | math/confidence-interval-calculator | sentence | `" 95% güvenle..."` → `"95% güvenle..."` |
| 8 | tr | money/pension-401k-ira-calculator | sentence | `" UK pension, ödeyerek..."` → `"UK pension, ödeyerek..."` |
| 9 | tr | money/sales-tax-by-state-calculator | sentence | `" $100.00 satın alma..."` → `"$100.00 satın alma..."` |
| 10 | tr | money/savings-vs-loan-payoff-calculator | sentence | `" 12 ay; krediyi ödemek..."` → `"12 ay; krediyi ödemek..."` |
| 11 | tr | salary/pto-calculator | sentence | `" 130.00 260.00 iş günü..."` → `"130.00 260.00 iş günü..."` |
| 12 | tr | salary/salary-country-comparison-calculator | sentence | `" 60,000.00 her para biriminde..."` → `"60,000.00 her para biriminde..."` |

Files edited (one engine block each): `hi/assets/js/engines-s2.js` (tip-tax-discount); `te/assets/js/engines-s1.js` (time, dividend-yield), `te/assets/js/engines-s3.js` (sleep), `te/assets/js/engines-s4.js` (time-zone, log); `tr/assets/js/engines-s3.js` (sales-tax-by-state, savings-vs-loan-payoff, pto, salary-country-comparison), `tr/assets/js/engines-s4.js` (confidence-interval, pension-401k-ira). For the six tr engines the artifact was a whole `" " +` fragment prefix (the dropped EN opener), removed so the sentence starts with its first real value. Proof: after the fix, `verify_tree.js` on hi/te/tr showed those 12 pages fully passing (the trees dropped to the same countdown/dice-only baseline as the other 29 trees), and the final all-tree recheck below shows zero STATIC failures anywhere.

## Item 2 — countdown + dice-random: documented dynamic-by-design behavioral tests

These two pages ship the empty-state placeholders as their statics **by design** — a real default render is impossible (countdown's default "from" is today, so its result changes every second; dice rolls are cryptographic random). No static values were faked and the pages themselves are unchanged. What changed is the harness (`~/workspace/builds/lang-reports-v3/final-fix-tools/verify_tree.js`, the same copy the v4 final recheck used): for exactly these two pages it now skips the meaningless static-vs-render comparison and runs **behavioral tests (failure class BEHAV)** against the tree's real engine, documented in a header block in the harness itself:

- **Countdown** — `Date` is pinned to two fixed instants and `compute({target:'2027-01-01', from:''})` must return hand-computed parts: pinned 2026-11-11T00:00:00Z → **[51, 0, 0, 0]** (Nov 11→Jan 1 = 30 + 21 days); pinned 2026-11-11T12:34:56Z → **[50, 11, 25, 4]** (51 days minus 12:34:56). The default render under the pinned clock must also produce break-table values Days-left `51`, Weeks-left `7.29`, Hours-total `1,224`, with the 51 days present in the result text. (Page defaults — target 2027-01-01, from blank — were first confirmed identical in all 32 trees.)
- **Dice** — 6,000 real 1d6 rolls: every roll an integer in 1..6, total == the roll, each face count inside [850, 1150] (expected 1,000, ±5σ band). 6,000 real 2d6 rolls: every total in 2..12 and equal to the sum of its two dice, and total 7 must be the modal outcome vs totals 2 and 12. Plus one default render (2d6) whose break table must be internally consistent (two dice in 1..6, table total == dice sum == result total, min 2 / max 12).

Results: the behavioral tests **PASS in all 32 trees** (any failure would surface as a BEHAV failure in the recheck below — there are none). Sample observed values from the EN tree probe: 1d6 face counts over 6,000 rolls = 994, 1023, 985, 1029, 996, 973; 2d6 totals over 6,000 rolls: 7 → 1025, 2 → 162, 12 → 171 (theory: 1000 vs ~167); countdown pinned at 2026-11-11T00:00Z → [51, 0, 0, 0], format "51 days, 0 hours, 0 minutes, 0 seconds".

## FINAL FULL RECHECK (cleanup pass — run end-to-end after the last change, as ordered)

1. `verify_tree.js` on **all 32 trees, all 133 config pages per tree = 4,256 page verifications: zero failures of any class anywhere** — no TEST, LINK, JSONLD, ENGINE, MISSING, NOCFG, STATIC, BREAK or BEHAV. Every tree reports `pages=133 ok=133 failing=0 classes={}` (log: `~/workspace/builds/calculatorly-v4-work/final-recheck.log`; the v4 original is preserved as `final-recheck-v4-original.log`). Before this pass every tree failed 2 pages (STATIC 10 + BREAK 2); hi/te/tr failed 3/7/8.
2. Independent audit (`final_audit.js`): **problems: 0** across all 32 trees — sitemap = **251** locs × 32, Money hub = **47** items × 32, Health hub = **19** items × 32 (counts unchanged), all 128 v4 pages present, hreflang = 33 on all localized v4 pages, FAQ JSON-LD matches on-page FAQ.
3. `node --check`: all 6 JS files × 32 trees = **192 files, 0 failures**.
4. EN v4 anchor suite re-run: **28/28 PASS** — the v4 engines are untouched and still exact (IUL 17,908.48 equivalence, withdrawals 16,470.09, metabolic BMR 1,780 / 1,353, etc.).

## Deliverable state after cleanup

- Tree updated in place (this tree). Zip rebuilt at the same path `~/workspace/your_files/site-builds-2026-11-27/calculatorly-v4-FINAL-all-languages-2026-11-27.zip` and the existing Drive file `1SV3vTTZqhi3RUDeTXtCNhbMIbhxVJv5l` updated **in place** (same link — the user had not deployed yet, so the single deploy copy is now the cleaned one). New zip size is recorded in the delivery note for this pass. NOT deployed — the user deploys.
- Standing flags unchanged: translations remain MT-assisted, not native-proofread. No other known imperfections remain in the tree's QA story: the QA gate is now fully green with no exclusions — the only special treatment is the documented behavioral testing of the two dynamic-by-design pages above.
