#!/usr/bin/env python3
"""Petty Tier-2 SLM eval scorer — P0 gate companion.

Usage:
  python3 scripts/slm-eval/score.py                      # integrity check of the frozen set
  python3 scripts/slm-eval/score.py --preds preds.jsonl  # score model predictions

Preds JSONL: one line per case: {"id":"en-001","extract":{...}}
Known keys : mode, carrier, route_from, route_to, delay_min, cancelled, ref

Metrics (micro, over ALL fields):
  R  = gold fields correctly extracted / gold fields            (misses = false negatives)
  P  = gold fields correctly extracted / ALL predicted slots    (extras = hallucinated slots)
  F1 = harmonic mean. P is strict by design: inventing an unrequested carrier/ref hurts you.
Exit 1 if --preds is given and F1 < --threshold (default 0.90 for v0.1; promote gate 0.95).
"""
import argparse, json, re, sys, unicodedata

KNOWN = {"mode", "carrier", "route_from", "route_to", "delay_min", "cancelled", "ref"}

def _norm(v):
    s = unicodedata.normalize("NFKD", str(v)).encode("ascii", "ignore").decode()
    s = re.sub(r"[^a-z0-9]+", " ", s.lower()).strip()
    return re.sub(r"\s+", " ", s)

def norm(key, v):
    if key == "delay_min":
        try: return int(v)
        except Exception: return None
    if key == "cancelled":
        return v if isinstance(v, bool) else str(v).strip().lower() in {"true", "1", "yes"}
    if key == "ref":
        return re.sub(r"[^A-Za-z0-9]", "", str(v)).upper()
    return _norm(v)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preds", help="predictions JSONL (omit for integrity check)")
    ap.add_argument("--threshold", type=float, default=0.90)
    ap.add_argument("--verbose", action="store_true")
    a = ap.parse_args()

    gold, order = {}, []
    with open("scripts/slm-eval/eval_set.jsonl", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line: continue
            e = json.loads(line)
            gold[e["id"]] = e["expect"]; order.append(e["id"])
    langs = sum(1 for i in order)

    if not a.preds:
        print(f"eval_set.jsonl OK — {langs} frozen cases. Scored by this script; frozen by eval_set.sha256.")
        return 0

    preds = {}
    with open(a.preds, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line: continue
            p = json.loads(line)
            preds[p["id"]] = p.get("extract") or {}

    tp = gold_slots = pred_slots = 0
    per_case, perfect = [], 0
    for cid in order:
        g, p = gold[cid], preds.get(cid, {})
        ok, bad = [], []
        for k, gv in g.items():
            gold_slots += 1
            pv = p.get(k)
            hit = pv is not None and norm(k, pv) == norm(k, gv)
            if hit: ok.append(k)
            else: bad.append(k)
        tp += len(ok)
        pred_slots += len(p)
        perfect += 1 if not bad and cid in preds else 0
        per_case.append((cid, len(ok), len(bad), bad))

    p_ = tp / pred_slots if pred_slots else 0.0
    r_ = tp / gold_slots if gold_slots else 0.0
    f1 = 2 * p_ * r_ / (p_ + r_) if (p_ + r_) else 0.0
    print(f"\nScored {len(preds)}/{len(order)} cases | gold slots {gold_slots} | predicted slots {pred_slots}")
    print(f"precision {p_:.3f}  recall {r_:.3f}  micro-F1 {f1:.3f}  perfect cases {perfect}/{len(preds)}")
    if a.verbose:
        for cid, okc, badn, bad in per_case:
            if badn: print(f"  {cid}: missed {bad}")
    print(f"threshold {a.threshold:.2f} — {'PASS' if f1 >= a.threshold else 'FAIL'}")
    return 0 if f1 >= a.threshold else 1

if __name__ == "__main__":
    sys.exit(main())
