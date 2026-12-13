import React from 'react'
import { PortableText as SanityPortableText, type PortableTextComponents } from 'next-sanity'
import { urlFor, getSanityImageSize } from './image'
import { getSiteSettings, type SanityBlock } from './queries'
import { resolveAffiliateUrl, addAffiliateTag, isAmazonAffiliateTarget } from '@/lib/affiliates'
import { ProductComparisonTable } from '@/components/blog/ProductComparisonTable'
import YouTubeLite from '@/components/blog/YouTubeLite'

// ─────────────────────────────────────────────────────────────────────────────
// Anchor ID generator for headings (used by Table of Contents)
// ─────────────────────────────────────────────────────────────────────────────

function slugify(text: unknown): string {
  if (!text) return ''
  const str = Array.isArray(text)
    ? text.map((t) => (typeof t === 'string' ? t : (t as { text?: string })?.text ?? '')).join('')
    : String(text)
  // Handle Arabic text — preserve Arabic characters in the ID
  return str
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\u0600-\u06FF\u0750-\u077Fa-z0-9-]/gi, '')
    .toLowerCase()
}


// ─────────────────────────────────────────────────────────────────────────────
// Star Rating Helper
// ─────────────────────────────────────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  const empty = 5 - full - (half ? 1 : 0)
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-400" aria-label={`Rating: ${rating} out of 5`}>
      {'★'.repeat(full)}
      {half && '½'}
      <span className="text-stone-300">{'★'.repeat(empty)}</span>
      <span className="ms-1 text-text-muted text-xs font-body">{rating.toFixed(1)}</span>
    </span>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Portable Text Component Map
// ─────────────────────────────────────────────────────────────────────────────

/** Builds the renderers. `tag` is the Amazon Associates tag from Site Settings (may be empty). */
function makeComponents(tag?: string | null): PortableTextComponents {
  return {
  // ── Block types ────────────────────────────────────────────────────────────
  block: {
    h2: ({ children, value }) => (
      <h2
        id={slugify((value?.children as { text?: string }[] | undefined)?.map((c) => c?.text))}
        className="font-arabic-heading font-bold text-text-primary mt-10 md:mt-12 mb-3 md:mb-4 leading-snug scroll-mt-24 text-[22px] sm:text-2xl md:text-3xl text-start text-balance ps-3 border-s-4 border-brand-primary/70"
      >
        {children}
      </h2>
    ),
    h3: ({ children, value }) => (
      <h3
        id={slugify((value?.children as { text?: string }[] | undefined)?.map((c) => c?.text))}
        className="font-arabic-heading font-bold text-text-primary mt-8 md:mt-10 mb-2 md:mb-3 leading-snug scroll-mt-24 text-[19px] sm:text-xl md:text-2xl text-start text-balance"
      >
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="font-arabic-heading font-bold text-text-primary mt-6 md:mt-8 mb-2 text-[17px] md:text-lg text-start">
        {children}
      </h4>
    ),
    normal: ({ children }) => (
      <p className="text-text-primary/90 leading-[1.75] rtl:leading-[1.95] text-[17px] md:text-[18px] mb-5 md:mb-6 text-start">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-s-4 border-brand-primary/60 bg-surface-card rounded-e-lg ps-4 pe-3 py-3 my-6 md:my-8 italic text-text-primary/80 text-base md:text-lg leading-[1.8] rtl:leading-[1.95]">
        {children}
      </blockquote>
    ),
  },

  // ── Lists ──────────────────────────────────────────────────────────────────
  list: {
    bullet: ({ children }) => (
      <ul className="text-text-primary/90 list-disc list-outside marker:text-brand-primary space-y-2.5 mb-6 ps-6 text-start">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="text-text-primary/90 list-decimal list-outside marker:text-brand-primary marker:font-semibold space-y-2.5 mb-6 ps-6 text-start">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="leading-[1.75] rtl:leading-[1.95] ps-1">{children}</li>,
    number: ({ children }) => <li className="leading-[1.75] rtl:leading-[1.95] ps-1">{children}</li>,
  },

  // ── Marks (inline) ─────────────────────────────────────────────────────────
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-text-primary">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    underline: ({ children }) => <u>{children}</u>,
    link: ({ children, value }) => {
      const rawHref: string | undefined = value?.href
      // Amazon product links typed into the editor: always tagged, opened in a new
      // tab and marked nofollow + sponsored (Google's rule for affiliate links),
      // whatever the editor ticked in the link dialog.
      const isAmazon = isAmazonAffiliateTarget(rawHref)
      const href = isAmazon && rawHref ? addAffiliateTag(rawHref, tag) : rawHref
      const opensNewTab = Boolean(value?.blank) || isAmazon
      const rel =
        [
          opensNewTab ? 'noopener noreferrer' : '',
          value?.nofollow || isAmazon ? 'nofollow' : '',
          isAmazon ? 'sponsored' : '',
        ]
          .filter(Boolean)
          .join(' ') || undefined
      return (
        <a
          href={href}
          target={opensNewTab ? '_blank' : undefined}
          rel={rel}
          className="text-brand-primary underline decoration-brand-primary/30 hover:decoration-brand-primary underline-offset-4 transition-colors break-words"
        >
          {children}
        </a>
      )
    },
  },

  // Unknown block types: visible hint while developing, nothing for visitors
  unknownType: ({ value }) =>
    process.env.NODE_ENV === 'development'
      ? <pre className="text-xs text-rose-600">Unknown block: {(value as { _type?: string })?._type}</pre>
      : null,

  // ── Custom types ───────────────────────────────────────────────────────────
  types: {
    // ── Inline image ──────────────────────────────────────────────────────────
    image: ({ value }) => {
      if (!value?.asset) return null
      // Intrinsic size (from the asset ref) so the browser reserves space → no layout shift
      const size = getSanityImageSize(value.asset?._ref, 900)
      return (
        <figure className="my-7 md:my-8 -mx-4 sm:mx-0 max-w-[100vw] sm:max-w-full">
          <div className="relative w-full sm:rounded-xl sm:border sm:border-surface-border bg-surface-card sm:p-4 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={urlFor(value).width(900).format('webp').url()}
              alt={value.alt ?? ''}
              width={size?.width}
              height={size?.height}
              className="w-full h-auto max-h-[70vh] sm:max-h-[500px] object-contain sm:rounded-lg"
              loading="lazy"
              decoding="async"
              sizes="(max-width: 768px) 100vw, 720px"
            />
          </div>
          {value.caption && (
            <figcaption className="text-text-muted text-xs md:text-sm text-center mt-2.5 px-4 sm:px-0">
              {value.caption}
            </figcaption>
          )}
        </figure>
      )
    },

    // ── Amazon Product Card ───────────────────────────────────────────────────
    amazonProductCard: ({ value }) => {
      if (!value?.name) return null
      const lang = (value._language as 'ar' | 'en') ?? 'ar'
      // resolveAffiliateUrl handles both ASIN and raw URL, always injects the tag
      const affiliateUrl = resolveAffiliateUrl(
        { asin: value.asin, affiliateUrl: value.affiliateUrl },
        lang,
        tag
      )

      const hasImg = Boolean(value.imageUrl)

      return (
        <div className="my-7 md:my-8 bg-surface-card rounded-xl border border-surface-border overflow-hidden max-w-full shadow-card">
          <div className={`grid ${hasImg ? 'grid-cols-[104px_minmax(0,1fr)] sm:grid-cols-[200px_minmax(0,1fr)]' : 'grid-cols-1'}`}>
            {/* Image */}
            {hasImg && (
              <div className="relative bg-white flex items-center justify-center p-2.5 sm:p-4 border-e border-surface-border sm:row-span-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value.imageUrl}
                  alt={value.name}
                  className="w-full h-auto max-h-28 sm:max-h-56 object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )}
            {/* Details */}
            <div className="p-3 sm:p-5 flex flex-col gap-1.5 sm:gap-3 min-w-0">
              {value.badge && (
                <span className="inline-block bg-amber-100 border border-amber-300 text-amber-800 text-[11px] sm:text-xs font-semibold px-2.5 py-0.5 sm:py-1 rounded-full w-fit max-w-full truncate">
                  {value.badge}
                </span>
              )}
              <h4 className="font-arabic-heading font-bold text-text-primary text-[15px] sm:text-lg leading-snug break-words line-clamp-3 sm:line-clamp-none">
                {value.name}
              </h4>
              {value.rating && (
                <div className="flex items-center gap-1.5 flex-wrap text-sm">
                  <StarRating rating={value.rating} />
                  {value.reviewCount && (
                    <span className="text-text-muted text-xs">({value.reviewCount.toLocaleString()})</span>
                  )}
                </div>
              )}
              {value.price && (
                <p className="text-text-primary font-bold text-lg sm:text-xl">
                  {value.price} <span className="text-text-muted text-sm font-normal">{lang === 'ar' ? 'ر.س' : 'SAR'}</span>
                </p>
              )}
            </div>
            {/* CTA — full width under the image + details on phones, inline on sm+ */}
            {affiliateUrl && (
              <div className={`${hasImg ? 'col-span-2 sm:col-span-1 sm:col-start-2' : ''} px-3 pb-3 sm:px-5 sm:pb-5 sm:pt-0`}>
                <a
                  href={affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow sponsored"
                  className="flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-dark active:bg-brand-deep text-white text-[15px] font-bold w-full sm:w-auto sm:inline-flex min-h-[48px] px-6 rounded-lg transition-colors shadow-sm"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                  </svg>
                  {lang === 'ar' ? 'اشتري الآن من أمازون' : 'Buy on Amazon'}
                </a>
              </div>
            )}
          </div>
        </div>
      )

    },

    // ── Product Comparison Table (VacuumWars-style Leaderboard) ───────────────
    productComparisonTable: ({ value }) => {
      if (!value?.products?.length) return null
      const lang = (value._language as 'ar' | 'en') ?? 'ar'
      return (
        <ProductComparisonTable
          heading={value.heading}
          products={value.products}
          language={lang}
          affiliateTag={tag}
        />
      )
    },

    // ── FAQ Block ─────────────────────────────────────────────────────────────
    faqBlock: ({ value }) => {
      if (!value?.items?.length) return null
      const lang = (value._language as 'ar' | 'en') ?? 'ar'
      return (
        <div className="my-8 md:my-10">
          <h2
            id="faq"
            className="font-arabic-heading font-bold text-text-primary mb-4 md:mb-6 leading-snug scroll-mt-24 text-[22px] sm:text-2xl md:text-3xl text-start text-balance ps-3 border-s-4 border-brand-primary/70"
          >
            {lang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
          </h2>
          <div className="space-y-3">
            {value.items.map((item: { question: string; answer: string }, i: number) => (
              <details key={i} className="bg-surface-card border border-surface-border rounded-xl group open:shadow-card open:border-brand-primary/30">
                <summary className="px-4 sm:px-5 py-3.5 min-h-[52px] cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-3 select-none">
                  <span className="font-arabic-heading font-semibold text-text-primary text-[15px] sm:text-base leading-snug text-start">
                    {item.question}
                  </span>
                  <svg
                    className="text-brand-primary shrink-0 transition-transform duration-200 group-open:rotate-180"
                    width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </summary>
                <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-text-primary/85 text-[15px] leading-[1.8] rtl:leading-[1.95] text-start border-t border-surface-border/60 pt-3.5">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      )
    },

    // ── Plain data table ──────────────────────────────────────────────────────
    tableBlock: ({ value }) => {
      const rows: { _key?: string; cells?: string[] }[] = value?.rows ?? []
      if (!rows.length) return null
      const hasHeader = value.firstRowHeader !== false
      const head = hasHeader ? rows[0] : undefined
      const body = hasHeader ? rows.slice(1) : rows
      const cellCls = 'px-3 py-2.5 sm:px-4 text-start align-top border-b border-surface-border'
      return (
        <div className="my-7 md:my-8 overflow-x-auto rounded-xl border border-surface-border bg-surface-card" tabIndex={0}>
          <table className="w-full min-w-[480px] border-collapse text-[15px] leading-[1.7] rtl:leading-[1.9] text-text-primary/90">
            {value.caption && (
              <caption className="px-4 py-3 text-start font-arabic-heading font-bold text-text-primary text-base border-b border-surface-border">
                {value.caption}
              </caption>
            )}
            {head && (
              <thead className="bg-brand-primary/10">
                <tr>
                  {(head.cells ?? []).map((c, i) => (
                    <th key={i} scope="col" className={`${cellCls} font-semibold text-text-primary`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {body.map((r, ri) => (
                <tr key={r._key ?? ri} className="even:bg-surface-base/60">
                  {(r.cells ?? []).map((c, ci) => (
                    <td key={ci} className={cellCls}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    },

    // ── YouTube (lite embed) ──────────────────────────────────────────────────
    youtubeEmbed: ({ value }) => {
      if (!value?.url) return null
      const lang = (value._language as 'ar' | 'en') ?? 'ar'
      return <YouTubeLite url={value.url} title={value.title} locale={lang} />
    },

    // ── Pros & Cons ───────────────────────────────────────────────────────────
    prosConsBlock: ({ value }) => {
      const pros: string[] = (value?.pros ?? []).filter(Boolean)
      const cons: string[] = (value?.cons ?? []).filter(Boolean)
      if (!pros.length && !cons.length) return null
      const isAr = (value?._language ?? 'ar') === 'ar'
      return (
        <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {pros.length > 0 && (
            <div className="bg-emerald-50 border border-emerald-200/60 rounded-xl p-4">
              <div className="text-emerald-800 font-bold text-sm mb-2 flex items-center gap-1.5">
                <span aria-hidden="true">✓</span><span>{isAr ? 'المميزات' : 'Pros'}</span>
              </div>
              <ul className="space-y-1.5 text-sm text-text-primary/90">
                {pros.map((p, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-600 font-bold shrink-0" aria-hidden="true">✓</span><span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {cons.length > 0 && (
            <div className="bg-rose-50 border border-rose-200/60 rounded-xl p-4">
              <div className="text-rose-800 font-bold text-sm mb-2 flex items-center gap-1.5">
                <span aria-hidden="true">✕</span><span>{isAr ? 'العيوب' : 'Cons'}</span>
              </div>
              <ul className="space-y-1.5 text-sm text-text-primary/90">
                {cons.map((c, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-rose-600 font-bold shrink-0" aria-hidden="true">✕</span><span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )
    },

    // ── Callout Block ─────────────────────────────────────────────────────────
    calloutBlock: ({ value }) => {
      if (!value?.text) return null
      const styles: Record<string, { border: string; bg: string; icon: string; label: string }> = {
        tip:       { border: 'border-emerald-500/30', bg: 'bg-emerald-500/5',  icon: '💡', label: 'Tip' },
        info:      { border: 'border-blue-500/30',    bg: 'bg-blue-500/5',     icon: 'ℹ️', label: 'Info' },
        warning:   { border: 'border-amber-500/30',   bg: 'bg-amber-500/5',    icon: '⚠️', label: 'Warning' },
        important: { border: 'border-red-500/30',     bg: 'bg-red-500/5',      icon: '🔴', label: 'Important' },
      }
      const s = styles[value.type ?? 'info'] ?? styles.info
      return (
        <div className={`my-7 md:my-8 p-3.5 sm:p-4 rounded-xl border ${s.border} ${s.bg}`}>
          <p className="text-text-primary/90 text-[15px] leading-[1.75] rtl:leading-[1.95] text-start">
            <span className="me-2">{s.icon}</span>
            {value.text}
          </p>
        </div>
      )
    },
  },
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Export
// ─────────────────────────────────────────────────────────────────────────────

interface PortableTextProps {
  value: SanityBlock[]
}

export async function PortableText({ value }: PortableTextProps) {
  // Cached per request and refreshed by the Sanity webhook, so this is free.
  const settings = await getSiteSettings()
  return <SanityPortableText value={value} components={makeComponents(settings?.amazonTag)} />
}

