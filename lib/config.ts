/**
 * Deployment-level configuration. These are the ONLY values that come from
 * environment variables. Everything else about a site (name, theme, fonts,
 * ad and analytics IDs…) is edited in Sanity → Site Settings.
 */
export const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '')

export const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? ''
export const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
