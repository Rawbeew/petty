/* Narrow JSON-object coercer shared by every persisted-state reader.
 * Same contract as the copies it replaces (kept behaviour-identical). */
export const asRecord = (v: unknown): Record<string, unknown> | null => {
  if (typeof v !== 'object' || v === null) return null;
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v)) out[k] = val;
  return out;
};
