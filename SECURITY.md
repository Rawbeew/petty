# Security policy — Petty

Petty is an information tool. The attack surface is small on purpose: static PWA, no accounts required for law, no telemetry, local-first storage. Security reports are still taken seriously.

**How to report:** open a private security advisory via GitHub (Security → Advisories) on [Rawbeew/petty](https://github.com/Rawbeew/petty) — preferred. If GitHub Advisories is unavailable to you, open a public issue asking for contact; do NOT put exploit detail in a public issue.

**Scope (please check first):**
- **In scope:** the app bundle (XSS, injection, CSP leaks), the Supabase schema/RLS (`supabase/migrations/`) and Edge Functions (`supabase/functions/`) — e.g. a path where the client could write `profiles.plan`, or an RLS row visible to another user; leaking envelopes decryptable by a non-participant; leaking any data cross-origin.
- **Out of scope:** agency websites Petty links to (report those to the agency), denial-of-service on GitHub Pages/Supabase, missing security headers on hosts Petty does not control, and reports requiring physical access to a device that has already cleared browser storage (clearing site data deletes everything; that is the design).
- **Never in scope to weaponize:** the complaint letter templates or rights data — inaccuracies are honesty bugs, not CVEs; file those as issues, they matter just as much.

**Response targets (best effort, single maintainer):** acknowledgement within 7 days; triage within 14; fix or a public statement within 90. If a fix ships, credit is given in the commit message unless you prefer anonymity.

**Hardening contract already in place:** AES-256-GCM envelopes for synced items (PBKDF2-250k, random IV per item); RLS on every table; plan fields writable only by the service role; `SAFE` parsing of all persisted state; CSP `default-src 'self'` with an explicit `connect-src` allowlist; `no-referrer`; no third-party scripts; no remote fonts; photos IndexedDB-only and never synced.

**Automated contributors / coding agents:** if you are an agent working this repository (including via maintainer tooling), your changes must be logged in the maintainer's internal session register before they are merged or pushed. Unlogged work is not mergeable — review starts from the register. The register lives outside the repo; its existence, not its contents, is what's published here. Force-pushing history, rewriting refs, or removing maintainer files without an owner-directed entry is treated as vandalism, not contribution.
