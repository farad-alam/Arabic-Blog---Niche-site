/**
 * Cache tags for single articles.
 *
 * Article slugs on these sites are Arabic. Cache tags travel in HTTP headers and
 * storage keys, which are only safe with plain ASCII, and a percent-encoded Arabic
 * slug can be longer than the 256 characters a tag may have. So the tag is a short
 * hash of the slug instead of the slug itself. The page (sanity/queries.ts) and the
 * webhook (app/api/revalidate/route.ts) both build it here, so they always match.
 */
function hash(text: string, seed: number): string {
  // FNV-1a, 32 bit
  let h = seed >>> 0
  for (const byte of new TextEncoder().encode(text)) {
    h ^= byte
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(36)
}

/** Normalise the way a slug is written (URL-decoded, Unicode NFC) so every caller hashes the same text. */
export function normalizeSlug(slug: string): string {
  let s = slug
  try {
    s = decodeURIComponent(slug)
  } catch {
    /* not percent-encoded: use as is */
  }
  return s.normalize('NFC')
}

export function postTag(slug: string): string {
  const s = normalizeSlug(slug)
  return `post-${hash(s, 0x811c9dc5)}${hash(s, 0x01234567)}`
}
