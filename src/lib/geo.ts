/* Petty — desk detection. Two honest signals, explicitly permissioned.
 * 1. Browser language → region (automatic, silent, coarse — as before).
 * 2. Geolocation → country (OPT-IN, once per click, via the button in the nav only).
 * Doctrine: coordinates are NEVER stored, NEVER sent anywhere except a single reverse lookup
 * (OpenStreetMap Nominatim, keyless, no cookie, no profile) and are discarded when the answer
 * arrives. We keep the two-letter country code, never the point. There is no passive tracking,
 * no re-ask on load, and the desk choice remains a manual override forever. */
import { COUNTRY_PACKS } from '../data/packs';

const EU_MEMBERS = new Set(['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE']);

/** Map an ISO 3166-1 alpha-2 region code to a launch-ring desk (EU27 → EU; unknown → US). */
export const packCodeForRegion = (regionUpper: string): string => {
  if (COUNTRY_PACKS.some(p => p.code === regionUpper)) return regionUpper;
  if (EU_MEMBERS.has(regionUpper)) return 'EU';
  return 'US';
};

/** Desk detection from the browser language, no permission asked. */
export const packCodeFromLanguage = (language: string): string => {
  const region = (language.split('-')[1] ?? '').toUpperCase();
  return packCodeForRegion(region);
};

export type GeoDeskResult =
  | { ok: true; code: string }
  | { ok: false; reason: string };

/** One-shot opt-in location → desk. Never stores coordinates; never auto-runs. */
export const detectPackByGeolocation = (): Promise<GeoDeskResult> => {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return Promise.resolve({ ok: false, reason: 'This device has no location service — the desk stays where you set it.' });
  }
  return new Promise<GeoDeskResult>(resolve => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        void (async () => {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&zoom=3&format=jsonv2`,
              { headers: { Accept: 'application/json-country-codes' } },
            );
            if (!res.ok) { resolve({ ok: false, reason: 'The one-time lookup did not answer — pick your desk manually.' }); return; }
            const j: unknown = await res.json();
            if (typeof j !== 'object' || j === null) { resolve({ ok: false, reason: 'The one-time lookup returned nothing — pick your desk manually.' }); return; }
            const address = (j as { address?: unknown }).address;
            const ccRaw = typeof address === 'object' && address !== null ? (address as { country_code?: unknown }).country_code : undefined;
            const cc = typeof ccRaw === 'string' ? ccRaw.toUpperCase() : '';
            if (!/^[A-Z]{2}$/.test(cc)) { resolve({ ok: false, reason: 'The lookup answered without a country — pick your desk manually.' }); return; }
            resolve({ ok: true, code: packCodeForRegion(cc) });
          } catch {
            resolve({ ok: false, reason: 'The one-time lookup failed (offline?) — pick your desk manually.' });
          }
        })();
      },
      err => {
        resolve({
          ok: false,
          reason: err.code === 1
            ? 'Permission not granted — nothing was stored, nothing was sent.'
            : 'Location unavailable — pick your desk manually.',
        });
      },
      { timeout: 10_000, maximumAge: 0, enableHighAccuracy: false },
    );
  });
};
