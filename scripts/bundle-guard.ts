/* Petty bundle guard — scans the built `dist/` for secrets that must never ship.
 * MIT-clean, dependency-free. Failures exit 1 and block the gate; warnings list only.
 * We scan OUR OWN build output only — never third-party targets. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname, relative } from 'node:path';

const ROOT = process.argv[2] ?? 'dist';
const MAX_BYTES = 8 * 1024 * 1024;
const SKIP = new Set(['.wasm', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.pdf']);

interface Rule { id: string; re: RegExp; tier: 'fail' | 'warn' }
const RULES: Rule[] = [
  { id: 'aws-access-key', re: /AKIA[0-9A-Z]{16}/g, tier: 'fail' },
  { id: 'github-token', re: /gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{22,}/g, tier: 'fail' },
  { id: 'stripe-live-secret', re: /sk_live_[0-9A-Za-z]{16,}|rk_live_[0-9A-Za-z]{16,}/g, tier: 'fail' },
  { id: 'stripe-webhook-secret', re: /whsec_[0-9A-Za-z]{24,}/g, tier: 'fail' },
  { id: 'openai-secret', re: /sk-(proj-)?[A-Za-z0-9_-]{32,}/g, tier: 'fail' },
  { id: 'anthropic-secret', re: /sk-ant-[A-Za-z0-9_-]{20,}/g, tier: 'fail' },
  { id: 'slack-token', re: /xox[baprs]-[0-9A-Za-z-]{10,}/g, tier: 'fail' },
  { id: 'google-api-key', re: /AIza[0-9A-Za-z_-]{35}/g, tier: 'fail' },
  { id: 'supabase-service-key-name', re: /SUPABASE_SERVICE_ROLE|supabase_service_role/g, tier: 'fail' },
  { id: 'server-db-url', re: /postgres(ql)?:\/\/[^\s"'<>]{8,}/gi, tier: 'fail' },
  { id: 'private-key-block', re: /-----BEGIN (RSA |EC |OPENSSH |PGP |)PRIVATE KEY-----/g, tier: 'fail' },
  { id: 'jwt', re: /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, tier: 'warn' },
];

/** JWT payloads are public for Supabase *anon* keys; only service_role fails the build. */
function jwtRole(jwt: string): string {
  try {
    const payload = jwt.split('.')[1] ?? '';
    const b64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const parsed: unknown = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
    if (typeof parsed !== 'object' || parsed === null) return '';
    const role: unknown = Reflect.get(parsed, 'role');
    return typeof role === 'string' ? role : '';
  } catch {
    return '';
  }
}

const files: string[] = [];
(function walk(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.git')) continue;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else files.push(p);
  }
})(ROOT);

interface Finding { file: string; index: number; rule: string; tier: 'fail' | 'warn' }
const findings: Finding[] = [];
let sourceMaps = 0;
for (const file of files) {
  if (SKIP.has(extname(file).toLowerCase())) continue;
  if (file.endsWith('.map')) { sourceMaps += 1; continue; }
  let text: string;
  try {
    if (statSync(file).size > MAX_BYTES) continue;
    text = readFileSync(file, 'utf8');
  } catch { continue; }
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    for (const m of text.matchAll(rule.re)) {
      const index = m.index;
      if (rule.id === 'jwt') {
        const role = jwtRole(m[0]);
        findings.push(role === 'service_role'
          ? { file, index, rule: 'supabase-service-role-jwt', tier: 'fail' }
          : { file, index, rule: 'jwt-public-or-unreadable', tier: 'warn' });
        continue;
      }
      findings.push({ file, index, rule: rule.id, tier: rule.tier });
    }
  }
}

const fails = findings.filter((f) => f.tier === 'fail');
const warns = findings.filter((f) => f.tier === 'warn');
for (const f of [...fails, ...warns]) {
  console.log(`[${f.tier.toUpperCase()}] ${f.rule} — ${relative(ROOT, f.file)} @ byte ${f.index}`);
}
if (sourceMaps > 0) console.log(`[WARN] ${sourceMaps} sourcemap(s) in ${ROOT} — fine for previews; do not attach to a public deploy.`);
console.log(`bundle-guard: ${files.length} files scanned · ${fails.length} blocking · ${warns.length} advisory`);
process.exit(fails.length > 0 ? 1 : 0);
