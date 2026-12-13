import { defineEnableDraftMode } from 'next-sanity/draft-mode'
import { previewClient } from '@/sanity/client'

/**
 * Turns on Next.js draft mode. Opened from the Studio "Open preview" action,
 * which adds a short-lived, single-purpose secret (created with the editor's own
 * Studio login) — so nobody without Studio access can switch preview on.
 * Requires the SANITY_API_READ_TOKEN env var (Viewer token).
 */
export const { GET } = defineEnableDraftMode({ client: previewClient })
