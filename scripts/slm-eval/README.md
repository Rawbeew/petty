# slm-eval — the frozen P0 gate for Petty's Tier 2 (on-device) model

**Nothing in this directory may drift silently. That is its entire job.**

## Contents
| File | Role |
|---|---|
| `eval_set.jsonl` | 88 frozen cases (EN 22 · FR 22 · ES 22 · IT 22, incl. 8 number-trap cases). Authoring v0.1, 2026-11-30. All refs are fictional (GF4521…). No PII. |
| `eval_set.sha256` | SHA-256 of the frozen set. The node gate (`scripts/slm-eval.test.ts`) fails the build if either drifts. |
| `score.py` | Scores model predictions against the set. Zero dependencies. |
| `slm-eval.test.ts` | In-repo integrity gate (parse, counts, keys, sha256). Runs in `npm test`. |

## Scoring protocol (the promotion gate)
1. Fine-tune anywhere (Kaggle/Colab, mT5-small encoder, IOB slots).
2. Dump predictions for **exactly these 88 cases**: `{"id":"en-001","extract":{...}}` → `preds.jsonl`.
3. `python3 scripts/slm-eval/score.py --preds preds.jsonl --threshold 0.90`
   - **v0.1 pass gate: micro-F1 ≥ 0.90.** Promote (user-visible opt-in) at **≥ 0.95** in P3/P5.
   - Precision is strict: invented carrier/ref counts as a hallucinated slot.
   - **Never tune on this set.** It is the exam, not the training gymnasium.

## Changing the set (freeze protocol)
Edits to `eval_set.jsonl` are allowed ONLY via a reviewed PR that also:
updates `eval_set.sha256`, adds a changelog line below, and cites the failure mode it adds coverage for.

## Changelog
- v0.1 (2026-11-30) — initial authoring. 80 slots + 8 numeric-noise traps (currency/date/seat/coach numbers must NOT leak into `delay_min`/fields).

## Wiring
`npm test` runs `scripts/slm-eval.test.ts`. The model never enters the verdict path; this set is about
**extraction drafts** that a human confirms before the deterministic engine runs.
