import { createClient } from 'next-sanity'
import { SANITY_DATASET, SANITY_PROJECT_ID } from '@/lib/config'

export const apiVersion = '2025-02-19'

// SANITY_API_HOST is for local testing only (scripts/dev/mock-sanity.ts serves demo data from memory).
const apiHost = process.env.SANITY_API_HOST

/**
 * Read client (published content only, no token).
 * useCdn is off on purpose: Next.js already caches every response until the
 * Sanity webhook clears it, and Sanity's CDN could hand back stale data right
 * after the webhook fires.
 */
export const client = createClient({
  projectId: SANITY_PROJECT_ID || 'unconfigured',
  dataset: SANITY_DATASET,
  apiVersion,
  useCdn: false,
  perspective: 'published',
  ...(apiHost ? { apiHost, useProjectHostname: false } : {}),
})

// Draft preview, server only. Needs a Viewer ("read") token so it can see
// unpublished drafts. Used only when Next.js draftMode is on (optional feature).
export const previewClient = client.withConfig({
  token: process.env.SANITY_API_READ_TOKEN,
  perspective: 'drafts',
  useCdn: false,
})
