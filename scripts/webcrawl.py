#!/usr/bin/env python3
"""Petty webcrawl — Firecrawl-style search + fetch → markdown/JSON, zero dependencies.

Doctrine (owner-set, 2026-11-30): as-legal-as-possible crawling.
  - robots.txt is honored every time (urllib.robotparser). Disallowed = skipped, logged, never forced.
  - Honest User-Agent; 1 request/second default; 2 MB response cap; 30 s timeouts.
  - No logins, no paywalls, no anti-bot bypass. PUBLIC pages only.
  - Search providers: Google CSE (GOOGLE_CSE_KEY + GOOGLE_CSE_CX, free 100/day) →
    Brave Search (BRAVE_SEARCH_KEY, free tier) → keyless fallbacks: DuckDuckGo Instant Answer API
    then Wikipedia OpenSearch (both official APIs; coverage ≈ encyclopedic, good for statute work).
  - Outputs are DISCOVERY, never enforcement evidence (repo-wide doctrine). YMYL prose is never generated here.
  - MediaWiki api.php is used ONLY for the 10-row query index (search), never bulk article pulls;
    article content is fetched through /wiki/ paths robots.txt permits. Wikipedia bot policy expects a
    descriptive UA — we send one.
  - Static HTML only — no JS execution. SPAs/anti-bot pages: use scripts/refresh_briefings.py with FIRECRAWL_API_KEY.

Usage:
  python3 scripts/webcrawl.py search "EU261 delay compensation" [--limit 5] [--fetch 3] [--out file.json|.md]
  python3 scripts/webcrawl.py fetch "https://www.caa.co.uk/passengers/" [--out page.md]
"""
import argparse, html, json, os, re, sys, time, urllib.parse, urllib.request, urllib.robotparser
from datetime import datetime, timezone
from html.parser import HTMLParser

UA = 'PettyWebCrawl/1.0 (+https://petty.app; public-information research; contact: ops@petty.app)'  # ASCII-only: http.client encodes headers as latin-1
RATE_DELAY = 1.0
MAX_BYTES = 2 * 1024 * 1024
_fetch_count = 0

def http_get(url, timeout=30):
    global _fetch_count
    if _fetch_count:
        time.sleep(RATE_DELAY)
    _fetch_count += 1
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml,application/json'})
    return urllib.request.urlopen(req, timeout=timeout)

def robots_ok(url):
    try:
        parts = urllib.parse.urlsplit(url)
        robots_url = f'{parts.scheme}://{parts.netloc}/robots.txt'
        # fetch robots.txt WITH OUR polite UA — the default urllib UA is often 403'd
        req = urllib.request.Request(robots_url, headers={'User-Agent': UA})
        body = urllib.request.urlopen(req, timeout=15).read().decode('utf-8', errors='replace')
        rp = urllib.robotparser.RobotFileParser()
        rp.parse(body.splitlines())
        return rp.can_fetch(UA, url)
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            return False  # site explicitly keeps bots out — obey
        return True  # 4xx/5xx on robots.txt ⇒ no policy declared ⇒ default-allow
    except Exception:
        return True  # unreachable robots.txt ⇒ default-allow (standard interpretation), logged by absence

SKIP_TAGS = {'script', 'style', 'noscript', 'header', 'footer', 'nav', 'form', 'svg'}

class MDExtractor(HTMLParser):
    """Minimal tag-soup → markdown: headings, paragraphs, list items, link text, pre/code blocks."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.skip, self.href = [], 0, []
    def _push(self, s):
        if s.strip(): self.out.append(s)
    def handle_starttag(self, tag, attrs):
        t = tag.lower()
        if t in SKIP_TAGS: self.skip += 1; return
        if self.skip: return
        if t in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'): self.out.append('\n' + '#' * int(t[1]) + ' ')
        elif t in ('p', 'div', 'section', 'article', 'br'): self.out.append('\n')
        elif t in ('ul', 'ol'): self.out.append('\n')
        elif t == 'li': self.out.append('\n- ')
        elif t in ('pre', 'code'): self.out.append(' `')
        elif t == 'a':
            href = dict(attrs).get('href', '')
            if href and not href.startswith(('javascript:', 'mailto:')): self.href.append(href)
    def handle_endtag(self, tag):
        t = tag.lower()
        if t in SKIP_TAGS: self.skip = max(0, self.skip - 1); return
        if self.skip: return
        if t in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'pre', 'code', 'a'): self.out.append('\n')
    def handle_data(self, data):
        if self.skip: return
        self.out.append(html.unescape(data))

def html_to_markdown(raw):
    p = MDExtractor()
    try: p.feed(raw[:MAX_BYTES])
    except Exception: pass
    text = ''.join(p.out)
    text = re.sub(r'[ \t]+', ' ', text)
    text = re.sub(r'\n\s*\n\s*\n+', '\n\n', text)
    lines = [ln.rstrip() for ln in text.split('\n')]
    return '\n'.join(ln for ln in lines if ln.strip()).strip()

def fetch_markdown(url):
    if not robots_ok(url):
        return None, 'blocked by robots.txt'
    try:
        with http_get(url) as r:
            ctype = (r.headers.get('Content-Type') or '').lower()
            body = r.read(MAX_BYTES)
        raw = body.decode('utf-8', errors='replace')
        if 'html' in ctype or '<html' in raw[:2000].lower():
            return html_to_markdown(raw), None
        return raw[:MAX_BYTES], None  # plain text / json passes through
    except Exception as e:  # noqa: BLE001
        return None, f'fetch error: {e}'

def _google(query, limit):
    key, cx = os.environ.get('GOOGLE_CSE_KEY'), os.environ.get('GOOGLE_CSE_CX')
    if not (key and cx): return None
    u = 'https://www.googleapis.com/customsearch/v1?' + urllib.parse.urlencode({'key': key, 'cx': cx, 'q': query, 'num': min(limit, 10)})
    d = json.loads(http_get(u).read().decode())
    return [{'title': i.get('title'), 'url': i.get('link'), 'snippet': i.get('snippet')} for i in d.get('items', [])]

def _brave(query, limit):
    key = os.environ.get('BRAVE_SEARCH_KEY')
    if not key: return None
    u = 'https://api.search.brave.com/res/v1/web/search?' + urllib.parse.urlencode({'q': query, 'count': min(limit, 20)})
    d = json.loads(http_get(u).read().decode(), )
    return [{'title': i.get('title'), 'url': i.get('url'), 'snippet': i.get('description')} for i in (d.get('web') or {}).get('results', [])]

def _ddg(query, limit):
    u = 'https://api.duckduckgo.com/?' + urllib.parse.urlencode({'q': query, 'format': 'json', 'no_html': 1})
    d = json.loads(http_get(u).read().decode())
    out = []
    if d.get('AbstractURL'):
        out.append({'title': d.get('Heading') or query, 'url': d['AbstractURL'], 'snippet': d.get('AbstractText')})
    for t in (d.get('RelatedTopics') or [])[:limit]:
        if isinstance(t, dict) and t.get('FirstURL'):
            out.append({'title': t.get('Text', '')[:120], 'url': t['FirstURL'], 'snippet': t.get('Text')})
    return out[:limit]

def _wiki(query, limit):
    # Full-text MediaWiki search — works for statute-y queries where OpenSearch finds nothing.
    u = 'https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'list': 'search', 'srsearch': query, 'srlimit': min(limit, 10), 'format': 'json'})
    d = json.loads(http_get(u).read().decode())
    out = []
    for it in (d.get('query') or {}).get('search', []):
        title = it.get('title') or ''
        snip = re.sub(r'<[^>]+>', '', it.get('snippet') or '')
        out.append({'title': title, 'url': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_')), 'snippet': html.unescape(snip)})
    return out

def search(query, limit):
    for name, provider in (('google-cse', _google), ('brave', _brave), ('wikipedia-fulltext', _wiki), ('duckduckgo-instant', _ddg)):
        try:
            r = provider(query, limit)
            if r:
                return name, r
            print(f'[provider {name}: 0 results]', file=sys.stderr)
        except Exception as e:  # noqa: BLE001
            print(f'[provider {name} failed: {e}]', file=sys.stderr)
    return None, []

def main():
    ap = argparse.ArgumentParser(description='Petty webcrawl — robots-respecting search+fetch → markdown/JSON')
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('search'); s.add_argument('query'); s.add_argument('--limit', type=int, default=5); s.add_argument('--fetch', type=int, default=3, help='fetch full markdown for the top N results'); s.add_argument('--out')
    f = sub.add_parser('fetch'); f.add_argument('url'); f.add_argument('--out')
    a = ap.parse_args()
    if a.cmd == 'fetch':
        md, err = fetch_markdown(a.url)
        if err: sys.exit(f'{a.url}: {err}')
        payload = {'url': a.url, 'fetched_at': datetime.now(timezone.utc).isoformat(), 'markdown': md}
        if a.out:
            open(a.out, 'w', encoding='utf-8').write(md if a.out.endswith('.md') else json.dumps(payload, indent=2))
            print(f'wrote {a.out} ({len(md)} chars)')
        else:
            print(md)
        return 0
    provider, results = search(a.query, a.limit)
    if provider is None:
        sys.exit('no search provider usable — set GOOGLE_CSE_KEY+GOOGLE_CSE_CX (free 100/day) or BRAVE_SEARCH_KEY (free tier), or rephrase for keyless Wikipedia/DDG. Refusing to scrape SERPs.')
    fetched = 0
    for r in results:
        if fetched >= a.fetch or not r.get('url'): break
        md, err = fetch_markdown(r['url'])
        if md:
            r['markdown'] = md; r['fetched'] = True; fetched += 1
        else:
            r['markdown'] = None; r['fetch_error'] = err
    payload = {'query': a.query, 'provider': provider, 'fetched_at': datetime.now(timezone.utc).isoformat(), 'results': results}
    if a.out:
        ext = os.path.splitext(a.out)[1]
        if ext == '.md':
            with open(a.out, 'w', encoding='utf-8') as fh:
                fh.write(f'# webcrawl — {a.query}\n\nprovider: {provider} · {payload["fetched_at"]}\n\n')
                for r in results:
                    fh.write(f'## {r.get("title") or r["url"]}\n<{r["url"]}>\n\n{r.get("snippet") or ""}\n\n{r.get("markdown") or ""}\n\n')
        else:
            json.dump(payload, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        print(f'wrote {a.out} ({len(results)} results, {fetched} fetched)')
    else:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    return 0

if __name__ == '__main__':
    sys.exit(main())
