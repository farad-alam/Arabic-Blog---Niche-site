import { getSiteSettings } from '@/sanity/queries'

export const dynamic = 'force-static'
export const revalidate = false

const TEXT = { 'Content-Type': 'text/plain; charset=utf-8' }

/** /ads.txt built from Site Settings. AdSense needs it to authorise the site. */
export async function GET() {
  const settings = await getSiteSettings()
  const lines: string[] = []
  const client = settings?.adsenseClient?.trim()
  if (client) lines.push(`google.com, ${client.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`)
  if (settings?.extraAdsTxt) lines.push(...settings.extraAdsTxt.split('\n').map((l) => l.trim()).filter(Boolean))
  if (!lines.length) return new Response('Not found', { status: 404, headers: TEXT })
  return new Response(`${lines.join('\n')}\n`, { headers: TEXT })
}
