#!/usr/bin/env python3
"""Petty artifact-freshness watcher — the Firecrawl pattern, YMYL-safe.

Re-fetches authoritative public pages, hashes a normalized snapshot, and reports drift.
It NEVER writes or rewrites legal prose. The artifact it (optionally) writes is a
freshness manifest + excerpts for downstream brief-building with human sign-off.

Usage:
  python3 scripts/refresh_briefings.py            check against pins; exit 2 on drift, 0 on stable
  python3 scripts/refresh_briefings.py --write    re-pin + write artifacts/ai-briefings.json

Env: FIRECRAWL_API_KEY (optional). Without it, plain HTTP fetch with a polite UA is used.
"""
import hashlib, json, os, sys, urllib.request
from datetime import datetime, timezone

SOURCES = json.load(open('scripts/briefings-sources.json'))['sources']
PIN = 'scripts/briefings.sha256.json'
ARTIFACT_DIR = 'artifacts'
UA = 'PettyFreshnessBot/1.0 (public-law freshness watcher; contact: billing@pettyapp.example)'

def fetch(url: str, key: str) -> str:
    if key:
        body = json.dumps({'url': url, 'formats': ['markdown']}).encode()
        req = urllib.request.Request('https://api.firecrawl.dev/v1/scrape', data=body, method='POST',
            headers={'Authorization': f'Bearer {key}', 'Content-Type': 'application/json'})
        with urllib.request.urlopen(req, timeout=90) as r:
            data = json.loads(r.read().decode())
        return ((data.get('data') or {}).get('markdown') or '').strip()
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml'})
    with urllib.request.urlopen(req, timeout=90) as r:
        raw = r.read().decode('utf-8', errors='replace')
    return raw

def normalize(text: str) -> str:
    lines = [ln.rstrip() for ln in text.replace('\r\n', '\n').split('\n')]
    return '\n'.join(ln for ln in lines if ln.strip()).strip()

def sha(text: str) -> str:
    return hashlib.sha256(text.encode('utf-8')).hexdigest()

def main() -> int:
    write = '--write' in sys.argv
    pins = {}
    if os.path.exists(PIN):
        pins = json.load(open(PIN))
    key = os.environ.get('FIRECRAWL_API_KEY', '').strip()
    results, drift, failed, skipped = [], 0, 0, 0
    for src in SOURCES:
        if src.get('needs_firecrawl') and not key:
            print(f"SKIP  {src['id']:28} needs FIRECRAWL_API_KEY (JS-challenge/anti-bot page) — not pinned")
            skipped += 1
            continue
        try:
            raw = fetch(src['url'], key)
        except Exception as e:  # noqa: BLE001 — report, never crash the batch
            print(f"FAIL  {src['id']:28} fetch error: {e}")
            failed += 1
            continue
        text = normalize(raw)
        h = sha(text[:8192])  # pin the stable 8 KiB skeleton — dynamic bytes live in the tail
        old = pins.get(src['id'])
        vol = bool(src.get('volatile'))
        state = 'STABLE' if old == h else ('NEW  ' if old is None else ('WARN ' if vol else 'DRIFT'))
        if old is not None and old != h and not vol:
            drift += 1
        print(f"{state} {src['id']:28} sha256={h[:12]} bytes={len(text)}{' (volatile — WARN only)' if vol else ''}")
        results.append({'id': src['id'], 'url': src['url'], 'role': src['role'], 'regime': src['regime'],
                        'sha256': h, 'pin_scope': 'first_8kib_normalized', 'volatile': bool(src.get('volatile')), 'bytes': len(text), 'excerpt': text[:2800]})
    if write:
        os.makedirs(ARTIFACT_DIR, exist_ok=True)
        new_pins = {r['id']: r['sha256'] for r in results}
        json.dump(new_pins, open(PIN, 'w'), indent=2)
        artifact = {'generated_at': datetime.now(timezone.utc).isoformat(),
                    'note': 'Freshness manifest + excerpts only. No legal prose generated. Human review required before any statute text changes propagate.',
                    'pages': results}
        json.dump(artifact, open(f'{ARTIFACT_DIR}/ai-briefings.json', 'w'), ensure_ascii=False, indent=2)
        print(f"\nWROTE {PIN} + {ARTIFACT_DIR}/ai-briefings.json ({len(results)} pages)")
        return 0 if failed == 0 else 1
    if failed and len(results) == 0:
        print('\nALL fetches failed — check network/keys; no drift verdict possible.')
        return 1
    if drift or failed:
        print(f"\nDRIFT/GAP: {drift} drifted, {failed} failed — EXIT 2 (cron should alert a human).")
        return 2
    print('\nSTABLE — pins hold.')
    return 0

if __name__ == '__main__':
    sys.exit(main())
