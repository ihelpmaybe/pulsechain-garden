/** Shared CSV helpers for look-dials packs. */

export function uniqCsv(...chunks) {
  const seen = new Set();
  const out = [];
  for (const chunk of chunks.join(", ").split(",")) {
    const t = chunk.trim();
    if (!t) continue;
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out.join(", ");
}
