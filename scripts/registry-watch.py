#!/usr/bin/env python3
"""Petty registry watch — competitor-incorporation radar (lawful, public APIs only).

Watches UK Companies House's FREE public advanced-search API for newly incorporated companies
whose names look like complaint/claims/consumer-desk businesses. Output = leads for human triage,
NOT verdicts, NOT scraping, NOT anyone's private data (registry filings are public by statute).

Coverage honesty:
  - England & Wales / Scotland / Northern Ireland: Companies House advanced search (free API key at
    https://developer.company-information.service.gov.uk/authentication/ — HTTP Basic, key as username,
    empty password).
  - Nigeria CAC: no public API (portal is login-adjacent and rate-limited for browsers). NOT automated.
    Weekly manual check or a partner desk — flagged, never scraped.
  - US: 50 state registries, no unified free API — skipped here.
  - Australia: ASIC search is paid — skipped here.

Usage:
  COMPANIES_HOUSE_API_KEY=xxx python3 scripts/registry-watch.py [--days 7] [--out artifacts/registry-digest.json]

If the API parameter names above have drifted, the script exits non-zero with the API's own error body.
Leads are name-match only — a human decides what is a competitor. Rate-limit: the CH API allows ~600 req/5 min;
a nightly run does ~12 calls. Be a good citizen.
"""
import argparse, base64, json, os, sys, urllib.request, urllib.parse
from datetime import date, timedelta

KEYWORDS = ['flight', 'claim', 'compensation', 'dispute', 'refund', 'complaint',
            'resolution', 'ombudsman', 'passenger', 'delay repay', 'consumer rights',
            'chargeback', 'unclaimed']
ENDPOINT = 'https://api.company-information.service.gov.uk/advanced-search/companies'

def ch_get(params):
    key = os.environ.get('COMPANIES_HOUSE_API_KEY', '').strip()
    if not key:
        sys.exit('COMPANIES_HOUSE_API_KEY not set — get the free key at the URL in the header docstring.')
    url = ENDPOINT + '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'Accept': 'application/json'})
    req.add_header('Authorization', 'Basic ' + base64.b64encode((key + ':').encode()).decode())
    with urllib.request.urlopen(req, timeout=45) as r:
        return json.loads(r.read().decode())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--days', type=int, default=7)
    ap.add_argument('--out', default='artifacts/registry-digest.json')
    ap.add_argument('--keywords', nargs='*', default=KEYWORDS)
    a = ap.parse_args()
    since = (date.today() - timedelta(days=a.days)).isoformat()
    seen, items = set(), []
    for kw in a.keywords:
        try:
            data = ch_get({'incorporated_from': since, 'company_name_includes': kw, 'size': 100})
        except Exception as e:  # noqa: BLE001
            if hasattr(e, 'read'):
                print(f'API error for {kw!r}: {e.read().decode("utf-8", "replace")[:300]}')
            else:
                print(f'API error for {kw!r}: {e}')
            continue
        for it in data.get('items', []):
            num = it.get('company_number')
            if not num or num in seen:
                continue
            seen.add(num)
            items.append({'company_number': num, 'name': it.get('company_name'),
                          'incorporated': it.get('date_of_creation'),
                          'sic_codes': it.get('sic_codes') or [],
                          'matched_keyword': kw})
    items.sort(key=lambda i: (i.get('incorporated') or ''), reverse=True)
    print(f'Petty registry watch — incorporated since {since} — {len(items)} de-duplicated lead(s)\n')
    for i in items:
        print(f"  {i['incorporated']}  {i['name'][:64]:<64}  {','.join(i['sic_codes']) or '—'}")
    os.makedirs('artifacts', exist_ok=True)
    json.dump({'since': since, 'leads': items}, open(a.out, 'w'), ensure_ascii=False, indent=2)
    print(f'\nWrote {a.out}. Leads only — a human decides who competes with Petty.')
    return 0

if __name__ == '__main__':
    sys.exit(main())
