/* Petty — shared signal types. NO seed/demo data exists in this build:
 * every rendered signal originates from a live, attributed open-government source
 * or is absent (citation-or-silence). The single vocabulary the whole app speaks —
 * a signal that cannot name its source cannot exist.
 *
 * Spatial provenance is part of that contract: lat/lng are either NULL (source publishes
 * no coordinates — the signal is listable but NEVER plotted) or a point derived from the
 * source's own geometry (GeoJSON), never synthesized. There is no centroid jitter, no
 * "approximate placeholder", no invented position. */

export type Pillar = 'health' | 'weather' | 'dispatch' | 'stops' | 'courts' | 'money' | 'luggage';
export type Confidence = 'verified_agency' | 'anonymized_approx' | 'unconfirmed_dispatch';

export interface SafetySignal {
  id: string; pillar: Pillar; title: string; agency: string; country: string;
  severity: 'critical' | 'high' | 'moderate' | 'watch';
  confidence: Confidence;
  /** null ⇒ source publishes NO coordinates; the signal must render as non-spatial. */
  lat: number | null;
  lng: number | null;
  /** ISO-8601 from the source's own date field; '' when unparseable/missing — the gate drops it. */
  publishedAt: string;
  summary: string; rawOfficialText: string; sourceUrl: string; tags: string[];
}

export const hasGeometry = (s: SafetySignal): s is SafetySignal & { lat: number; lng: number } =>
  typeof s.lat === 'number' && typeof s.lng === 'number' && Number.isFinite(s.lat) && Number.isFinite(s.lng);
