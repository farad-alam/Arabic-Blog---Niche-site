import { revalidatePath, revalidateTag } from 'next/cache'
import { type NextRequest, NextResponse } from 'next/server'
import { parseBody } from 'next-sanity/webhook'
import { normalizeSlug, postTag } from '@/lib/cache-tags'
import { pingIndexNow } from '@/lib/indexnow'
import { getSiteSettings } from '@/sanity/queries'

type WebhookBody = {
  _type?: string
  _id?: string
  language?: 'ar' | 'en'
  slug?: string
  categoryId?: string
  /** Values before the edit, so a renamed slug or a moved article also refreshes its old pages */
  prevSlug?: string
  prevCategoryId?: string
  /** Older webhooks sent the category under this name */
  categoryRef?: string
}

/** Expire a cache tag immediately (Next 16 takes a cache profile as the second argument). */
const expire = (tag: string) => revalidateTag(tag, { expire: 0 })

/**
 * Sanity webhook → on-demand revalidation.
 *
 * Pages are rendered once and then served from the cache with almost no CPU. They are
 * re-rendered only when this webhook says their content changed, and only the pages
 * that show the changed document: one article edit never re-renders the other articles.
 *
 * In Sanity → API → Webhooks → Create webhook:
 *   URL         https://<your-site>/api/revalidate
 *   Trigger on  Create, Update, Delete
 *   Filter      _type in ["post","category","author","staticPage","siteSettings","faqItem","featuredPick"]
 *   Projection  { _type, _id, language, "slug": slug.current, "categoryId": category._ref,
 *                 "prevSlug": before().slug.current, "prevCategoryId": before().category._ref }
 *   Secret      the same value as SANITY_WEBHOOK_SECRET
 *   Drafts      off
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_WEBHOOK_SECRET
  if (!secret) return NextResponse.json({ error: 'SANITY_WEBHOOK_SECRET is not set' }, { status: 500 })

  let body: WebhookBody | null
  try {
    const parsed = await parseBody<WebhookBody>(req, secret)
    if (!parsed.isValidSignature) return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    body = parsed.body
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  if (!body?._type) return NextResponse.json({ error: 'Missing _type' }, { status: 400 })

  const { _type: type, language, slug, prevSlug } = body
  const categoryId = body.categoryId ?? body.categoryRef
  const { prevCategoryId } = body

  switch (type) {
    case 'post':
      expire('posts') // home, article lists, search index, sitemaps
      if (categoryId) expire(`category-${categoryId}`) // that category's page
      if (prevCategoryId && prevCategoryId !== categoryId) expire(`category-${prevCategoryId}`) // article moved out of a category
      if (slug) expire(postTag(slug)) // only this article, not the others
      else revalidatePath('/[locale]/[slug]', 'page') // no slug in the event (some deletes): refresh all articles
      if (prevSlug && prevSlug !== slug) expire(postTag(prevSlug)) // slug changed: the old address must now be a 404
      break
    case 'category':
      expire('categories') // menu and footer are on every page: the site refreshes page by page, on next visit
      break
    case 'author':
      expire('authors')
      break
    case 'faqItem':
      expire('faqItems')
      break
    case 'featuredPick':
      expire('featuredPicks')
      break
    case 'staticPage':
      expire('staticPages')
      break
    case 'siteSettings':
      expire('siteSettings') // every page reads the settings: refreshed page by page, on next visit
      break
    default:
      return NextResponse.json({ ok: true, ignored: type })
  }

  const indexNow = await notifyIndexNow(type, language, slug, prevSlug)
  return NextResponse.json({ ok: true, revalidated: type, indexNow, at: new Date().toISOString() })
}

/**
 * Tells Bing (IndexNow) which article address just changed. Does nothing until a key is
 * saved in Site Settings → Analytics & Tools, and never throws, so a failed ping cannot
 * break the revalidation above. Arabic slugs are percent-encoded, as IndexNow requires.
 */
async function notifyIndexNow(type: string, language?: string, slug?: string, prevSlug?: string): Promise<string> {
  if (type !== 'post' || !slug || (language !== 'ar' && language !== 'en')) return 'skipped'
  try {
    const settings = await getSiteSettings()
    if (!settings?.indexNowKey) return 'skipped'
    const path = (s: string) => `/${language}/${encodeURIComponent(normalizeSlug(s))}`
    const paths = [path(slug)]
    if (prevSlug && prevSlug !== slug) paths.push(path(prevSlug)) // the old address is gone: Bing should drop it
    return await pingIndexNow(settings.indexNowKey, paths)
  } catch {
    return 'failed'
  }
}
