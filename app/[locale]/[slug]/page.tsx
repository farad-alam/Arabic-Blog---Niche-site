import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { type Locale, locales, formatDate, t } from '@/lib/i18n'
import { getPost, getRecentPostSlugs, getSiteSettings, type SanityBlock } from '@/sanity/queries'
import { urlFor, getImageUrl, getSanityCdnUrl } from '@/sanity/image'
import { getSiteName, getTwitterHandle } from '@/lib/site'
import { PortableText } from '@/sanity/portableText'
import { articleSchema, breadcrumbSchema, faqSchema, BASE_URL } from '@/lib/schema'
import TableOfContents from '@/components/blog/TableOfContents'
import RelatedArticles from '@/components/blog/RelatedArticles'
import ShareButtons from '@/components/blog/ShareButtons'
import AuthorBox from '@/components/blog/AuthorBox'
import ReadingProgress from '@/components/blog/ReadingProgress'
import AdSlot from '@/components/ads/AdSlot'
import type { Metadata } from 'next'
import { normalizeSlug } from '@/lib/cache-tags'

// Static HTML, cached until the Sanity webhook fires revalidateTag/revalidatePath.
export const revalidate = false

// Only the newest articles are prerendered at build time. Older ones are rendered
// on first visit, then cached (dynamicParams defaults to true).
export async function generateStaticParams() {
  const params: { locale: string; slug: string }[] = []
  for (const locale of locales) {
    const slugs = await getRecentPostSlugs(locale)
    slugs.forEach((slug) => params.push({ locale, slug }))
  }
  return params
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug: rawSlug } = await params
  // Arabic slugs can arrive percent-encoded: always work with the readable form
  const slug = normalizeSlug(rawSlug)
  if (!locales.includes(locale as Locale)) return {}
  
  const { isEnabled: isDraft } = await draftMode()
  const [post, settings] = await Promise.all([
    getPost(slug, locale as Locale, isDraft),
    getSiteSettings(),
  ])
  if (!post) return {}

  const isAr = locale === 'ar'
  const title = post.seoTitle || post.title
  const description = post.seoDescription || post.excerpt
  const siteName = getSiteName(settings, locale as Locale)

  // Featured image takes priority; fallback to Sanity static OG image, then default /opengraph-image.png
  // crop:true → exact 1200x630 file so declared og:image dimensions match
  const ogImageUrl =
    getImageUrl(post.mainImage, { width: 1200, height: 630, crop: true }) ||
    getImageUrl(settings?.seoImage, { width: 1200, height: 630, crop: true }) ||
    '/opengraph-image.png'

  // hreflang: self-referencing entries + x-default (default locale = ar)
  const arSlug = isAr ? slug : post.translation?.slug.current
  const enSlug = isAr ? post.translation?.slug.current : slug

  // Search engines cut titles at roughly 60 characters. Append the site name only
  // when the whole title still fits; otherwise the article title stands alone.
  const MAX_TITLE = 60
  const withSiteName = `${title} | ${siteName}`
  const documentTitle = withSiteName.length <= MAX_TITLE ? withSiteName : title

  return {
    title: { absolute: documentTitle },
    description,
    ...(isDraft
      ? { robots: { index: false, follow: false } }
      : post.noIndex
        ? { robots: { index: false, follow: true } }
        : {}),
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt || post.publishedAt,
      url: post.canonicalUrl || `/${locale}/${slug}`,
      siteName,
      locale: isAr ? 'ar_SA' : 'en_US',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.mainImage?.alt || title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
      creator: getTwitterHandle(settings),
    },
    alternates: {
      canonical: post.canonicalUrl || `/${locale}/${slug}`,
      languages: {
        ...(arSlug && { ar: `/ar/${arSlug}` }),
        ...(enSlug && { en: `/en/${enSlug}` }),
        ...(arSlug && { 'x-default': `/ar/${arSlug}` }),
      },
    },
  }
}

/**
 * Splits the article body once, after the intro (3rd plain paragraph), so a
 * mobile in-content ad can sit between the two halves. Rules:
 *  - only for articles with enough paragraphs (otherwise the ad dominates)
 *  - never splits in the middle of a list or right before a list item
 */
function splitBodyForAd(body: SanityBlock[]): [SanityBlock[], SanityBlock[]] {
  const MIN_PARAGRAPHS = 6
  const AFTER_PARAGRAPH = 3
  const isParagraph = (b: SanityBlock) =>
    b._type === 'block' && (b.style === 'normal' || !b.style) && !b.listItem

  const total = body.filter(isParagraph).length
  if (total < MIN_PARAGRAPHS) return [body, []]

  let count = 0
  for (let i = 0; i < body.length - 1; i++) {
    if (!isParagraph(body[i])) continue
    count++
    if (count >= AFTER_PARAGRAPH && !body[i + 1].listItem) {
      return [body.slice(0, i + 1), body.slice(i + 1)]
    }
  }
  return [body, []]
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug: rawSlug } = await params
  // Arabic slugs can arrive percent-encoded: always work with the readable form
  const slug = normalizeSlug(rawSlug)
  if (!locales.includes(locale as Locale)) notFound()

  const l = locale as Locale
  const { isEnabled: isDraft } = await draftMode()
  const post = await getPost(slug, l, isDraft)
  if (!post) notFound()

  const isAr = l === 'ar'
  const mainImageUrl = getImageUrl(post.mainImage, { width: 1200, height: 675 })
  
  const categoryTitle = isAr ? post.category?.titleAr : post.category?.titleEn
  const categorySlug = isAr ? post.category?.slugAr?.current : post.category?.slugEn?.current

  const authorName = isAr && post.author?.firstNameAr
    ? `${post.author.firstNameAr} ${post.author.lastNameAr ?? ''}`.trim()
    : `${post.author?.firstName ?? ''} ${post.author?.lastName ?? ''}`.trim()

  const jobTitle = post.author
    ? (isAr ? post.author.jobTitleAr ?? post.author.jobTitle : post.author.jobTitle)
    : undefined

  const [bodyIntro, bodyRest] = post.body ? splitBodyForAd(post.body) : [[], []]

  // getSiteSettings() is React-cached — no extra API call, shares the result
  // already fetched by the layout, navbar and footer in the same render tree.
  const settings = await getSiteSettings()
  const siteName = getSiteName(settings, l)

  const jsonLd = articleSchema({
    title: post.title,
    description: post.excerpt,
    slug: post.slug.current,
    language: l,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    keywords: post.keywords,
    imageUrl: getImageUrl(post.mainImage, { width: 1200, height: 630, crop: true }),
    wordCount: post.wordCount,
    siteName,
    logoUrl: getSanityCdnUrl(settings?.logo?.asset?.url, 256),
    author: post.author ? {
      firstName: post.author.firstName,
      lastName: post.author.lastName,
      slug: post.author.slug,
      jobTitle: post.author.jobTitle,
    } : undefined,
  })

  // BreadcrumbList JSON-LD — mirrors the visual breadcrumb above
  const crumbs = [
    { name: isAr ? 'الرئيسية' : 'Home', url: `${BASE_URL}/${l}` },
    ...(categoryTitle && categorySlug
      ? [{ name: categoryTitle, url: `${BASE_URL}/${l}/category/${categorySlug}` }]
      : []),
    { name: post.title, url: `${BASE_URL}/${l}/${slug}` },
  ]

  // FAQPage JSON-LD — collect items from all faqBlock blocks in the body
  const faqItems =
    post.body
      ?.filter((b) => b._type === 'faqBlock')
      .flatMap(
        (b) =>
          ((b as { items?: { question: string; answer: string }[] }).items ?? [])
      ) ?? []

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs)) }}
      />
      {faqItems.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqItems)) }}
        />
      )}
      {isDraft && (
        <div className="sticky top-0 z-50 bg-amber-400 text-black text-sm font-semibold text-center py-2 px-4" dir="ltr">
          Draft preview — not public.{' '}
          <a href={`/api/draft-mode/disable?redirect=/${l}/${slug}`} className="underline">
            Exit preview
          </a>
        </div>
      )}
      <ReadingProgress targetId="article-content" />
      <main className="min-h-screen bg-surface-base pt-4 md:pt-8 pb-16 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── Breadcrumb ────────────────────────────────────────────────── */}
          <nav aria-label={isAr ? 'مسار التنقل' : 'Breadcrumb'} className="mb-4 md:mb-8">
            {/* Phones: a single, thumb-friendly "back" link */}
            <Link
              href={categoryTitle && categorySlug ? `/${l}/category/${categorySlug}` : `/${l}`}
              className="md:hidden inline-flex items-center gap-1 min-h-[44px] -ms-1 pe-3 text-sm font-medium text-text-muted active:text-brand-primary"
            >
              <svg className="rtl:rotate-180 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              <span className="truncate max-w-[70vw]">
                {categoryTitle && categorySlug ? categoryTitle : isAr ? 'الرئيسية' : 'Home'}
              </span>
            </Link>

            {/* md+: full trail */}
            <ol className="hidden md:flex flex-wrap items-center gap-2 text-sm text-text-muted">
              <li>
                <Link href={`/${l}`} className="hover:text-brand-primary transition-colors">
                  {isAr ? 'الرئيسية' : 'Home'}
                </Link>
              </li>
              {categoryTitle && categorySlug && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link href={`/${l}/category/${categorySlug}`} className="hover:text-brand-primary transition-colors">
                      {categoryTitle}
                    </Link>
                  </li>
                </>
              )}
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text-primary line-clamp-1 max-w-[60ch]">{post.title}</li>
            </ol>
          </nav>

          <article>
            
            {/* ── 3-Column Layout: TOC | Content | Sidebar (xl) — single readable column below ── */}
            <div className="grid grid-cols-1 xl:grid-cols-[220px_minmax(0,1fr)_280px] gap-6 xl:gap-10 max-w-[760px] mx-auto xl:max-w-none">

              {/* LEFT — Table of contents (desktop) */}
              {post.body && (
                <aside aria-label={isAr ? 'محتويات المقال' : 'Table of contents'} className="hidden xl:block">
                  <div className="sticky top-28">
                    <TableOfContents body={post.body} variant="desktop" locale={l} />
                  </div>
                </aside>
              )}

              {/* CENTER — Header, Image, Article body */}
              <div className="min-w-0 xl:col-start-2">
                
                {/* ── Article Header ────────────────────────────────────────────── */}
                <header className="mb-5 md:mb-8 text-start">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3 md:mb-5">
                    {categoryTitle && categorySlug && (
                      <Link
                        href={`/${l}/category/${categorySlug}`}
                        className="bg-brand-primary/10 text-brand-primary border border-brand-primary/20 text-xs font-semibold font-body px-3 py-1.5 rounded-full hover:bg-brand-primary hover:text-white transition-colors"
                      >
                        {categoryTitle}
                      </Link>
                    )}
                    <span className="text-text-muted text-[13px] md:text-sm flex items-center gap-2">
                      <time dateTime={post.publishedAt}>
                        {formatDate(post.publishedAt, l)}
                      </time>
                      {post.updatedAt && post.updatedAt !== post.publishedAt && (
                        <>
                          <span className="opacity-50" aria-hidden="true">·</span>
                          <span className="flex items-center gap-1">
                            <span>{t(l, 'article.updatedAt')}:</span>
                            <time dateTime={post.updatedAt}>{formatDate(post.updatedAt, l)}</time>
                          </span>
                        </>
                      )}
                      {post.readTime && (
                        <>
                          <span className="opacity-50" aria-hidden="true">•</span>
                          <span>{post.readTime}</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h1 className="font-arabic-heading font-bold text-[26px] sm:text-4xl md:text-5xl text-text-primary leading-[1.4] md:leading-[1.3] text-balance mb-3 md:mb-5">
                    {post.title}
                  </h1>
                  
                  <p className="font-body text-text-muted text-base md:text-xl leading-relaxed line-clamp-3 md:line-clamp-none mb-4 md:mb-6">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center gap-4 pb-4 md:pb-6 border-b border-surface-border">
                    {post.author && (
                      <address className="not-italic min-w-0">
                        <Link href={`/${l}/authors/${post.author.slug.current}`} rel="author" className="flex items-center gap-3 group min-h-[44px]">
                          {post.author.avatar?.asset ? (
                            <Image
                              src={urlFor(post.author.avatar).width(80).height(80).format('webp').url()}
                              alt={authorName}
                              width={40}
                              height={40}
                              className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover border border-surface-border group-hover:border-brand-primary transition-colors shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-brand-primary/10 flex items-center justify-center text-base text-brand-primary font-bold shrink-0">
                              {authorName.charAt(0)}
                            </div>
                          )}
                          <div className="text-start min-w-0">
                            <p className="font-bold text-text-primary text-sm group-hover:text-brand-primary transition-colors truncate">
                              {authorName}
                            </p>
                            {jobTitle && (
                              <p className="text-text-muted text-xs mt-0.5 truncate">{jobTitle}</p>
                            )}
                          </div>
                        </Link>
                      </address>
                    )}
                  </div>
                </header>

                {/* ── Main Image (full-bleed on phones so it's the first visual) ─ */}
                {mainImageUrl && (
                  <figure className="-mx-4 sm:mx-0 mb-5 md:mb-8 sm:rounded-2xl overflow-hidden border-y sm:border border-surface-border">
                    <div className="relative aspect-[16/10] sm:aspect-video w-full bg-surface-raised">
                      <Image
                        src={mainImageUrl}
                        alt={post.mainImage?.alt ?? post.title}
                        fill
                        priority
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 760px, 640px"
                        className="object-cover"
                      />
                    </div>
                  </figure>
                )}

                {/* ── Affiliate Disclosure (compact) ───────────────────────────── */}
                {post.affiliateDisclosure && (
                  <aside
                    aria-label={isAr ? 'تنويه الروابط التابعة' : 'Affiliate disclosure'}
                    className="flex items-start gap-2.5 bg-amber-50 border border-amber-200/80 rounded-lg px-3.5 py-3 mb-6 md:mb-8 text-[13px] leading-relaxed text-stone-700"
                  >
                    <svg className="shrink-0 mt-0.5 text-amber-600" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                    <p className="text-start">
                      {isAr
                        ? 'تنويه: يحتوي هذا المقال على روابط تابعة. قد نربح عمولة عند شرائك من خلالها دون أي تكلفة إضافية عليك. شكراً لدعمك!'
                        : 'Disclosure: This article contains affiliate links. We may earn a commission if you make a purchase through these links at no extra cost to you. Thank you for your support!'}
                    </p>
                  </aside>
                )}

                {/* ── Mobile TOC (trigger row + floating button + bottom sheet) ── */}
                {post.body && <TableOfContents body={post.body} variant="mobile" locale={l} />}

                {/* ── Article body ────────────────────────────────────────────── */}
                <section id="article-content" className="article-body">
                  {post.body ? (
                    <>
                      <PortableText value={bodyIntro} />
                      {bodyRest.length > 0 && (
                        <>
                          {/* In-content ad: phones/tablets only (desktop uses the sidebar slot) */}
                          <AdSlot locale={l} size="rectangle" className="xl:hidden" slotId={settings?.adSlotInArticle} />
                          <PortableText value={bodyRest} />
                        </>
                      )}
                    </>
                  ) : (
                    <div className="p-8 bg-surface-card rounded-xl text-center border border-surface-border">
                      <p className="text-text-muted">{isAr ? 'لا يوجد محتوى.' : 'No content available.'}</p>
                    </div>
                  )}
                </section>

                {/* End-of-article ad: phones/tablets only */}
                <AdSlot locale={l} size="rectangle" className="xl:hidden" slotId={settings?.adSlotInArticle} />

                {/* Footer: tags, share, author */}
                <footer className="mt-8 md:mt-12">
                  {post.keywords && post.keywords.length > 0 && (
                    <div className="pt-6 md:pt-8 border-t border-surface-border">
                      <p className="text-text-primary font-bold mb-3 text-sm">
                        {isAr ? 'الكلمات المفتاحية:' : 'Tags:'}
                      </p>
                      <ul className="flex flex-wrap gap-2">
                        {post.keywords.map((keyword) => (
                          <li key={keyword} className="bg-surface-card border border-surface-border text-text-muted text-[13px] px-3 py-1.5 rounded-lg">
                            {keyword}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <ShareButtons
                    title={post.title}
                    slug={post.slug.current}
                    locale={l}
                    twitterHandle={getTwitterHandle(settings)}
                  />
                  <AuthorBox author={post.author} siteName={siteName} locale={l} />
                </footer>

                {/* Phones / tablets: swipeable "Read also" rail right after the author box */}
                <RelatedArticles posts={post.related} locale={l} variant="rail" className="xl:hidden mt-2" />
              </div>

              {/* RIGHT — Sidebar (desktop only; mobile gets in-content ads + the rail above) */}
              <aside aria-label={isAr ? 'الشريط الجانبي' : 'Article sidebar'} className="hidden xl:block xl:col-start-3 xl:row-start-1">
                <div className="xl:sticky xl:top-28 space-y-6">
                  <AdSlot locale={l} size="tall" className="!my-0" slotId={settings?.adSlotSidebar} />
                  <RelatedArticles posts={post.related} locale={l} variant="sidebar" />
                </div>
              </aside>

            </div>
          </article>
        </div>
      </main>
    </>
  )
}
