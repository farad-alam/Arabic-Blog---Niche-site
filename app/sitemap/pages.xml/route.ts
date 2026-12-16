import { NextResponse } from 'next/server'
import { BASE_URL } from '@/lib/config'
import { getAllPostsForSitemap, getIndexableCategorySlugs } from '@/sanity/queries'

// Built once, then served from the cache until the Sanity webhook clears the tag.
export const dynamic = 'force-static'
export const revalidate = false

export async function GET() {
  const [posts, indexableCategories] = await Promise.all([
    getAllPostsForSitemap(),
    getIndexableCategorySlugs(),
  ])
  const newest = posts.map((p) => p.updatedAt || p.publishedAt).filter(Boolean).sort().pop()
  const feedLastmod = newest ? newest.split('T')[0] : undefined

  const pages: { url: string; changefreq: string; priority: string; lastmod?: string }[] = [
    { url: `${BASE_URL}/ar`, changefreq: 'daily', priority: '1.0', lastmod: feedLastmod },
    { url: `${BASE_URL}/en`, changefreq: 'daily', priority: '0.9', lastmod: feedLastmod },
    { url: `${BASE_URL}/ar/articles`, changefreq: 'daily', priority: '0.8', lastmod: feedLastmod },
    { url: `${BASE_URL}/en/articles`, changefreq: 'daily', priority: '0.7', lastmod: feedLastmod },
    // Category pages the editor marked "indexable" in Studio (noindex ones are never listed)
    ...indexableCategories.flatMap((c) => [
      { url: `${BASE_URL}/ar/category/${encodeURIComponent(c.slugAr)}`, changefreq: 'weekly', priority: '0.6', lastmod: feedLastmod },
      { url: `${BASE_URL}/en/category/${encodeURIComponent(c.slugEn)}`, changefreq: 'weekly', priority: '0.5', lastmod: feedLastmod },
    ]),
    { url: `${BASE_URL}/ar/about`, changefreq: 'monthly', priority: '0.4' },
    { url: `${BASE_URL}/en/about`, changefreq: 'monthly', priority: '0.4' },
    { url: `${BASE_URL}/ar/contact`, changefreq: 'monthly', priority: '0.4' },
    { url: `${BASE_URL}/en/contact`, changefreq: 'monthly', priority: '0.4' },
    { url: `${BASE_URL}/ar/privacy`, changefreq: 'yearly', priority: '0.2' },
    { url: `${BASE_URL}/en/privacy`, changefreq: 'yearly', priority: '0.2' },
    { url: `${BASE_URL}/ar/terms`, changefreq: 'yearly', priority: '0.2' },
    { url: `${BASE_URL}/en/terms`, changefreq: 'yearly', priority: '0.2' },
    { url: `${BASE_URL}/ar/disclosure`, changefreq: 'yearly', priority: '0.2' },
    { url: `${BASE_URL}/en/disclosure`, changefreq: 'yearly', priority: '0.2' },
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${p.url}</loc>${p.lastmod ? `\n    <lastmod>${p.lastmod}</lastmod>` : ''}
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, must-revalidate',
    },
  })
}
