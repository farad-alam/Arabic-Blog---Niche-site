import { defineEnableDraftMode } from 'next-sanity/draft-mode'
import { previewClient } from '@/sanity/client'

/**
 * Turns on Next.js draft mode. Opened from the Studio "Open preview" action,
 * which adds a short-lived, single-purpose secret (created with the editor's own
 * Studio login) — so nobody without Studio access can switch preview on.
 *
 * Needs the SANITY_API_READ_TOKEN env var (Viewer token). Without it, preview is
 * simply disabled (503) — the rest of the site is unaffected.
 */
const enable = defineEnableDraftMode({ client: previewClient })

export async function GET(request: Request) {
  if (!process.env.SANITY_API_READ_TOKEN) {
    return new Response(
      'Preview is not configured: add SANITY_API_READ_TOKEN to the site environment variables.',
      { status: 503 },
    )
  }
  return enable.GET(request)
}
