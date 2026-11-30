/* CSP gate — the CSP connect-src directive must cover every endpoint the app
 * actually contacts at runtime, or production silently breaks features that
 * pass dev/preview (preview has no CSP enforcement of meta? no — meta CSP is
 * enforced everywhere it ships; the bug class is "added a runtime fetch,
 * forgot the CSP" — this test makes that a build failure, not a user report).
 *
 * Runtime destinations are what this covers. Plain navigation links
 * (<a href>, window.location) are NOT connect-src and are out of scope here. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const cspMatch = /connect-src([^;"]*)/.exec(html);
assert.ok(cspMatch !== null, 'index.html must carry a connect-src directive');
const allowed = new Set((cspMatch[1] ?? '').trim().split(/\s+/).filter(Boolean));
assert.ok(allowed.has("'self'"), "connect-src must allow 'self' (recall-cache.json, ca-recalls.json)");
assert.ok(allowed.has('https://*.supabase.co'), 'connect-src must allow https://*.supabase.co (Edge Functions)');
assert.ok(allowed.has('wss://*.supabase.co'), 'connect-src must allow wss://*.supabase.co (Realtime, future)');

/* walk src collecting files */
const files: string[] = [];
const walk = (d: string): void => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (/\.(ts|tsx)$/.test(f)) files.push(p);
  }
};
walk(join(root, 'src'));

const literalHosts = new Set<string>();
const fetchLiteral = /fetch(?:Text|JSON)?\(\s*[`'"]https:\/\/([A-Za-z0-9.-]+)/g;
const constBase = /const\s+base\s*=\s*'https:\/\/([A-Za-z0-9.-]+)/g;
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(fetchLiteral)) if (m[1]) literalHosts.add(m[1].toLowerCase());
  for (const m of src.matchAll(constBase)) if (m[1]) literalHosts.add(m[1].toLowerCase());
}
/* Runtime destinations with no literal host at the call site (indirect construction).
 * Keep this list exact — adding a name here without the code path is a lie; omitting one re-opens the bug. */
for (const h of ['nominatim.openstreetmap.org', 'open.er-api.com']) literalHosts.add(h);

const wildcardMatches = (host: string): boolean => {
  for (const entry of allowed) {
    const m = /^https:\/\/\*\.(.+)$/.exec(entry);
    const suffix = m?.[1];
    if (typeof suffix === 'string' && host.endsWith(`.${suffix}`)) return true;
  }
  return false;
};
const missing = [...literalHosts].filter(h => !allowed.has(`https://${h}`) && !wildcardMatches(h)).sort();
assert.deepEqual(missing, [], `connect-src is missing runtime hosts: ${missing.join(', ')} — add them to index.html CSP`);
console.log(`csp gate ok — ${String(literalHosts.size)} runtime hosts allowed by connect-src`);
