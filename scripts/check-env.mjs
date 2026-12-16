/**
 * Runs first in "cf:build". Stops the build with a clear message when a required
 * build variable is missing, instead of deploying a broken or wrongly named site.
 */
const required = ['NEXT_PUBLIC_SITE_URL', 'NEXT_PUBLIC_SANITY_PROJECT_ID', 'CF_WORKER_NAME']
const missing = required.filter((name) => !process.env[name]?.trim())
if (missing.length) {
  console.error(`\nMissing build variable(s): ${missing.join(', ')}`)
  console.error('Add them in Cloudflare → Worker → Settings → Build → Variables and secrets, then retry the build.\n')
  process.exit(1)
}
const url = process.env.NEXT_PUBLIC_SITE_URL.trim()
if (!/^https?:\/\/[^/]+$/.test(url)) {
  console.error(`\nNEXT_PUBLIC_SITE_URL must look like https://example.com with no trailing slash (got "${url}").\n`)
  process.exit(1)
}
console.log(`Build variables OK for ${url}`)
