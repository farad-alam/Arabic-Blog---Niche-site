import { cache } from 'react'
import { client, previewClient } from './client'
import type { Locale } from '@/lib/i18n'
import { postTag } from '@/lib/cache-tags'
import type { ThemeSettings } from '@/lib/theme'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type SanityBlock = {
  _type: string
  _key: string
  [key: string]: unknown
}

export type SanityAuthor = {
  firstName: string
  lastName: string
  firstNameAr?: string
  lastNameAr?: string
  slug: { current: string }
  avatar?: { asset: { _ref: string }; alt: string }
  jobTitle?: string
  jobTitleAr?: string
  shortBio?: string
  shortBioAr?: string
  fullBio?: SanityBlock[]
  expertiseAreas?: string[]
  yearsExperience?: number
  linkedin?: string
  twitter?: string
  website?: string
}

export type SanityCategory = {
  _id: string
  titleAr: string
  titleEn: string
  slugAr: { current: string }
  slugEn: { current: string }
  descriptionAr?: string
  descriptionEn?: string
  parent?: { titleAr: string; titleEn: string; slugAr: { current: string }; slugEn: { current: string } }
  icon?: string
  /** Studio toggle: when true the category page is indexable + in the sitemap */
  indexable?: boolean
  order?: number
  postCount?: number
}

export type SanityPost = {
  _id: string
  language: 'ar' | 'en'
  title: string
  slug: { current: string }
  excerpt: string
  mainImage?: {
    asset?: { _ref?: string; secure_url?: string; url?: string }
    externalUrl?: string
    alt: string
  }
  category?: SanityCategory
  author?: SanityAuthor
  publishedAt: string
  updatedAt?: string
  articleType?: string
  keywords?: string[]
  body?: SanityBlock[]
  seoTitle?: string
  seoDescription?: string
  canonicalUrl?: string
  noIndex?: boolean
  affiliateDisclosure?: boolean
  overallRating?: number
  translation?: { slug: { current: string }; language: 'ar' | 'en' } | null
  related?: SanityPostCard[]
  readTime?: string
  wordCount?: number
}

export type SanityPostCard = {
  _id: string
  language: 'ar' | 'en'
  title: string
  slug: { current: string }
  excerpt: string
  mainImage?: { asset?: { _ref?: string; secure_url?: string; url?: string }; externalUrl?: string; alt: string }
  category?: { titleAr: string; titleEn: string; slugAr: { current: string }; slugEn: { current: string } }
  author?: Pick<SanityAuthor, 'firstName' | 'lastName' | 'firstNameAr' | 'lastNameAr' | 'slug' | 'avatar'>
  publishedAt: string
  readTime?: string
}


// ─────────────────────────────────────────────────────────────────────────────
// Reusable GROQ fragments
// ─────────────────────────────────────────────────────────────────────────────

const AUTHOR_FRAGMENT = `
  "author": author->{
    firstName,
    lastName,
    firstNameAr,
    lastNameAr,
    slug,
    avatar { asset, alt },
    jobTitle,
    jobTitleAr,
    shortBio,
    shortBioAr,
    expertiseAreas,
    yearsExperience,
    linkedin,
    twitter,
    website
  }
`

const CATEGORY_FRAGMENT = `
  "category": category->{
    _id,
    titleAr,
    titleEn,
    slugAr,
    slugEn,
    descriptionAr,
    descriptionEn,
    icon,
    "parent": parent->{ titleAr, titleEn, slugAr, slugEn }
  }
`

const POST_CARD_FRAGMENT = `
  _id,
  language,
  title,
  slug,
  excerpt,
  mainImage { asset, externalUrl, alt },
  "category": category->{ titleAr, titleEn, slugAr, slugEn },
  "author": author->{ firstName, lastName, firstNameAr, lastNameAr, slug, avatar { asset, alt } },
  publishedAt,
  "readTime": round(length(pt::text(body)) / 1500) + " min"
`


// ─────────────────────────────────────────────────────────────────────────────
// Posts — filtered by language
// ─────────────────────────────────────────────────────────────────────────────

/** Get all posts for a given locale (listing page) */
export async function getPostsByLocale(locale: Locale, limit = 50): Promise<SanityPostCard[]> {
  return client.fetch(
    `*[_type == "post" && language == $locale && noIndex != true] | order(publishedAt desc) [0...$limit] {
      ${POST_CARD_FRAGMENT}
    }`,
    { locale, limit },
    { next: { revalidate: false, tags: ['posts'] } }
  )
}

/** One page of the public article archive, plus the total so the UI can paginate. */
export async function getPostsPage(
  locale: Locale,
  page: number,
  pageSize: number,
): Promise<{ posts: SanityPostCard[]; total: number }> {
  const start = (page - 1) * pageSize
  const end = start + pageSize
  return client.fetch(
    `{
      "posts": *[_type == "post" && language == $locale && noIndex != true] | order(publishedAt desc) [$start...$end] {
        ${POST_CARD_FRAGMENT}
      },
      "total": count(*[_type == "post" && language == $locale && noIndex != true])
    }`,
    { locale, start, end },
    { next: { revalidate: false, tags: ['posts'] } }
  )
}

/**
 * Slugs of the newest posts for a locale — used in generateStaticParams.
 * Only these are prerendered at build time; every other article is rendered
 * on its first visit and then cached until the Sanity webhook clears it.
 * This keeps builds fast even with tens of thousands of articles.
 */
export async function getRecentPostSlugs(locale: Locale, limit = 100): Promise<string[]> {
  const results = await client.fetch<{ slug: { current: string } }[]>(
    `*[_type == "post" && language == $locale && noIndex != true] | order(publishedAt desc) [0...$limit]{ slug }`,
    { locale, limit },
    { next: { revalidate: false, tags: ['posts'] } }
  )
  return results.map((r) => r.slug.current)
}

/** Get all posts of both locales for the sitemap */
export async function getAllPostsForSitemap(): Promise<
  {
    slug: string
    language: 'ar' | 'en'
    updatedAt?: string
    publishedAt: string
    translationSlug?: string
  }[]
> {
  return client.fetch(
    `*[_type == "post" && noIndex != true] {
      "slug": slug.current,
      language,
      publishedAt,
      updatedAt,
      "translationSlug": coalesce(
        translation->slug.current,
        *[_type == "post" && !(_id in path("drafts.**")) && translation._ref == ^._id][0].slug.current
      )
    }`,
    {},
    { next: { revalidate: false, tags: ['posts'] } }
  )
}

/** Get a single post by slug — wrapped with React cache to dedupe calls */
export const getPost = cache(async (slug: string, locale: Locale, preview = false): Promise<SanityPost | null> => {
  // Draft preview: read drafts with the token client, never cached
  const sanity = preview ? previewClient : client
  return sanity.fetch(
    `*[_type == "post" && slug.current == $slug && language == $locale][0] {
      _id,
      language,
      title,
      slug,
      excerpt,
      mainImage { asset, externalUrl, alt },
      ${CATEGORY_FRAGMENT},
      ${AUTHOR_FRAGMENT},
      publishedAt,
      "updatedAt": _updatedAt,
      articleType,
      keywords,
      "body": body[] {
        ...,
        _type == "amazonProductCard" => { ..., "_language": ^.language },
        _type == "productComparisonTable" => { ..., "_language": ^.language },
        _type == "prosConsBlock" => { ..., "_language": ^.language },
        _type == "faqBlock" => { ..., "_language": ^.language },
        _type == "youtubeEmbed" => { ..., "_language": ^.language },
      },
      seoTitle,
      seoDescription,
      canonicalUrl,
      noIndex,
      affiliateDisclosure,
      overallRating,
      "translation": coalesce(
        translation->{ slug, language },
        *[_type == "post" && !(_id in path("drafts.**")) && translation._ref == ^._id][0]{ slug, language }
      ),
      "readTime": round(length(pt::text(body)) / 1500) + " min",
      "wordCount": length(string::split(pt::text(body), " ")),
      "related": *[_type == "post" && language == $locale && category._ref == ^.category._ref && slug.current != $slug && noIndex != true][0...3] {
        ${POST_CARD_FRAGMENT}
      }
    }`,
    { slug, locale },
    // Per-post tag: editing one article clears only that article, not all of them.
    preview ? { cache: 'no-store' } : { next: { revalidate: false, tags: [postTag(slug)] } }
  )
})

// ─────────────────────────────────────────────────────────────────────────────
// Categories
// ─────────────────────────────────────────────────────────────────────────────

/** Get all top-level categories */
export async function getTopLevelCategories(): Promise<SanityCategory[]> {
  return client.fetch(
    `*[_type == "category" && !defined(parent)] | order(order asc) {
      _id,
      titleAr,
      titleEn,
      slugAr,
      slugEn,
      descriptionAr,
      descriptionEn,
      icon,
      order
    }`,
    {},
    { next: { revalidate: false, tags: ['categories'] } }
  )
}

/** Get a single category by slug (locale-aware) */
export const getCategoryBySlug = cache(
  async (slug: string, locale: Locale): Promise<SanityCategory | null> => {
    const field = locale === 'ar' ? 'slugAr.current' : 'slugEn.current'
    return client.fetch(
      `*[_type == "category" && ${field} == $slug][0] {
        _id,
        titleAr,
        titleEn,
        slugAr,
        slugEn,
        descriptionAr,
        descriptionEn,
        icon,
        indexable,
        "parent": parent->{ titleAr, titleEn, slugAr, slugEn }
      }`,
      { slug },
      { next: { revalidate: false, tags: ['categories'] } }
    )
  }
)

/** Get posts for a specific category, filtered by locale */
export async function getPostsByCategory(
  categoryId: string,
  locale: Locale,
  limit = 20
): Promise<SanityPostCard[]> {
  return client.fetch(
    `*[_type == "post" && language == $locale && category._ref == $categoryId && noIndex != true]
      | order(publishedAt desc) [0...$limit] {
      ${POST_CARD_FRAGMENT}
    }`,
    { locale, categoryId, limit },
    { next: { revalidate: false, tags: [`category-${categoryId}`] } }
  )
}

/** Get all category slugs — for generateStaticParams */
export async function getAllCategorySlugs(): Promise<
  { slugAr: string; slugEn: string }[]
> {
  const results = await client.fetch<
    { slugAr: { current: string }; slugEn: { current: string } }[]
  >(
    `*[_type == "category"]{ slugAr, slugEn }`,
    {},
    { next: { revalidate: false, tags: ['categories'] } }
  )
  return results.map((r) => ({ slugAr: r.slugAr.current, slugEn: r.slugEn.current }))
}

/** Categories the editor switched to "indexable" in Studio — used by the sitemap. */
export async function getIndexableCategorySlugs(): Promise<{ slugAr: string; slugEn: string }[]> {
  const results = await client.fetch<
    { slugAr: { current: string }; slugEn: { current: string } }[]
  >(
    `*[_type == "category" && indexable == true]{ slugAr, slugEn }`,
    {},
    { next: { revalidate: false, tags: ['categories'] } }
  )
  return results.map((r) => ({ slugAr: r.slugAr.current, slugEn: r.slugEn.current }))
}

/** Top-level categories with the number of published posts in a locale */
export async function getCategoriesWithCounts(locale: Locale): Promise<SanityCategory[]> {
  return client.fetch(
    `*[_type == "category" && !defined(parent)] | order(order asc) {
      _id,
      titleAr,
      titleEn,
      slugAr,
      slugEn,
      descriptionAr,
      descriptionEn,
      icon,
      order,
      "postCount": count(*[_type == "post" && language == $locale && noIndex != true && category._ref == ^._id])
    }`,
    { locale },
    { next: { revalidate: false, tags: ['categories', 'posts'] } }
  )
}

export type CategoryWithPosts = SanityCategory & {
  posts: SanityPostCard[]
}

/** Top-level categories with their latest posts for the SEO-first homepage */
export async function getHomepageCategoriesWithPosts(
  locale: Locale,
  postsPerCategory = 4
): Promise<CategoryWithPosts[]> {
  return client.fetch(
    `*[_type == "category" && !defined(parent)] | order(order asc) {
      _id,
      titleAr,
      titleEn,
      slugAr,
      slugEn,
      descriptionAr,
      descriptionEn,
      icon,
      order,
      "postCount": count(*[_type == "post" && language == $locale && noIndex != true && category._ref == ^._id]),
      "posts": *[_type == "post" && language == $locale && noIndex != true && category._ref == ^._id]
        | order(publishedAt desc) [0...$postsPerCategory] {
        ${POST_CARD_FRAGMENT}
      }
    }`,
    { locale, postsPerCategory },
    { next: { revalidate: false, tags: ['categories', 'posts'] } }
  )
}

/** Lightweight record used by the client-side search page */
export type SearchIndexEntry = {
  title: string
  slug: string
  language: 'ar' | 'en'
  excerpt?: string
  publishedAt: string
  categoryTitle?: string
  mainImage?: SanityPostCard['mainImage']
}

/** Every indexable post (both locales) — baked into /search-index.json at build time */
export async function getSearchIndex(): Promise<SearchIndexEntry[]> {
  return client.fetch(
    `*[_type == "post" && noIndex != true] | order(publishedAt desc) {
      title,
      "slug": slug.current,
      language,
      excerpt,
      publishedAt,
      "categoryTitle": select(language == "ar" => category->titleAr, category->titleEn),
      mainImage { asset, externalUrl, alt }
    }`,
    {},
    { next: { revalidate: false, tags: ['posts'] } }
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Authors
// ─────────────────────────────────────────────────────────────────────────────

export type SanityAuthorWithPosts = SanityAuthor & {
  _id: string
  fullBio?: SanityBlock[]
  posts: SanityPostCard[]
}

export async function getAllAuthorSlugs(): Promise<string[]> {
  const results = await client.fetch<{ slug: { current: string } }[]>(
    `*[_type == "author"]{ slug }`,
    {},
    { next: { revalidate: false, tags: ['authors'] } }
  )
  return results.map((r) => r.slug.current)
}

export const getAuthor = cache(
  async (slug: string, locale: Locale): Promise<SanityAuthorWithPosts | null> => {
    return client.fetch(
      `*[_type == "author" && slug.current == $slug][0] {
        _id,
        firstName,
        lastName,
        firstNameAr,
        lastNameAr,
        slug,
        avatar { asset, alt },
        jobTitle,
        jobTitleAr,
        shortBio,
        shortBioAr,
        fullBio,
        expertiseAreas,
        yearsExperience,
        linkedin,
        twitter,
        website,
        "posts": *[_type == "post" && language == $locale && references(^._id) && noIndex != true]
          | order(publishedAt desc) {
          ${POST_CARD_FRAGMENT}
        }
      }`,
      { slug, locale },
      { next: { revalidate: false, tags: ['authors'] } }
    )
  }
)

// ─────────────────────────────────────────────────────────────────────────────
// Site Settings
// ─────────────────────────────────────────────────────────────────────────────

export type SanitySiteSettings = {
  // Identity
  siteNameAr?: string
  siteNameEn?: string
  logo?: { asset?: { _ref?: string; url?: string }; alt?: string }
  favicon?: { asset?: { _ref?: string; url?: string } }
  appleTouchIcon?: { asset?: { _ref?: string; url?: string } }
  // SEO
  seoTitleAr?: string
  seoDescriptionAr?: string
  seoTitleEn?: string
  seoDescriptionEn?: string
  seoImage?: { asset?: { _ref?: string; url?: string }; alt?: string }
  // Analytics — all optional, script only renders if value is present
  gaId?: string
  gscVerification?: string
  bingVerification?: string
  clarityId?: string
  hotjarId?: string
  adsenseClient?: string
  /** AdSense ad unit IDs (optional; without them only Auto ads can show) */
  adSlotInArticle?: string
  adSlotSidebar?: string
  /** Extra lines for /ads.txt (other ad networks) */
  extraAdsTxt?: string
  /** Bing IndexNow key */
  indexNowKey?: string
  /** Colours, fonts and corner style */
  theme?: ThemeSettings
  // Amazon Associates tag (Site Settings → Analytics & Tools)
  amazonTag?: string
  // Social
  twitter?: string
  facebook?: string
  instagram?: string
  youtube?: string
  tiktok?: string
  pinterest?: string
  // Homepage hero
  heroBadgeAr?: string
  heroBadgeEn?: string
  heroHeadingAr?: string
  heroHeadingEn?: string
  heroHighlightAr?: string
  heroHighlightEn?: string
  heroSubheadingAr?: string
  heroSubheadingEn?: string
  // Homepage Top Picks section chrome
  picksBadgeAr?: string
  picksBadgeEn?: string
  picksHeadingAr?: string
  picksHeadingEn?: string
  picksSubheadingAr?: string
  picksSubheadingEn?: string
  picksCtaAr?: string
  picksCtaEn?: string
  // Homepage FAQ section chrome
  faqBadgeAr?: string
  faqBadgeEn?: string
  faqHeadingAr?: string
  faqHeadingEn?: string
  // Trust strip
  homepageSections?: string[]
  trustLineAr?: string
  trustLineEn?: string
  // Footer
  footerAboutAr?: string
  footerAboutEn?: string
  copyrightAr?: string
  copyrightEn?: string
  // Contact
  contactEmail?: string
  contactPhone?: string
  whatsapp?: string
  addressAr?: string
  addressEn?: string
}

/**
 * getSiteSettings — fetches the singleton siteSettings document.
 *
 * Performance notes:
 * - Wrapped in React cache(): within a single server render tree,
 *   this is called at most once regardless of how many components need it.
 * - ISR tag 'siteSettings': cached between requests. Only re-fetches
 *   when the Sanity webhook fires revalidateTag('siteSettings').
 * - Workflow: Save in Sanity → webhook → cache busted → next visitor
 *   gets fresh data. Zero redeploys needed.
 */
export const getSiteSettings = cache(
  async (): Promise<SanitySiteSettings | null> => {
    return client.fetch(
      `*[_type == "siteSettings"][0] {
        siteNameAr,
        siteNameEn,
        logo {
          asset->{ url },
          alt
        },
        favicon {
          asset->{ url }
        },
        appleTouchIcon {
          asset->{ url }
        },
        seoTitleAr,
        seoDescriptionAr,
        seoTitleEn,
        seoDescriptionEn,
        seoImage {
          "asset": { "_ref": asset._ref, "url": asset->url },
          alt
        },
        gaId,
        gscVerification,
        bingVerification,
        clarityId,
        hotjarId,
        adsenseClient,
        adSlotInArticle,
        adSlotSidebar,
        extraAdsTxt,
        indexNowKey,
        theme,
        amazonTag,
        twitter,
        facebook,
        instagram,
        youtube,
        tiktok,
        pinterest,
        heroBadgeAr,
        heroBadgeEn,
        heroHeadingAr,
        heroHeadingEn,
        heroHighlightAr,
        heroHighlightEn,
        heroSubheadingAr,
        heroSubheadingEn,
        picksBadgeAr,
        picksBadgeEn,
        picksHeadingAr,
        picksHeadingEn,
        picksSubheadingAr,
        picksSubheadingEn,
        picksCtaAr,
        picksCtaEn,
        faqBadgeAr,
        faqBadgeEn,
        faqHeadingAr,
        faqHeadingEn,
        homepageSections,
        trustLineAr,
        trustLineEn,
        footerAboutAr,
        footerAboutEn,
        copyrightAr,
        copyrightEn,
        contactEmail,
        contactPhone,
        whatsapp,
        addressAr,
        addressEn
      }`,
      {},
      { next: { revalidate: false, tags: ['siteSettings'] } }
    )
  }
)

// ─────────────────────────────────────────────────────────────────────────────
// Homepage FAQ items
// ─────────────────────────────────────────────────────────────────────────────

export type SanityFaqItem = {
  _id: string
  questionAr: string
  questionEn: string
  answerAr: string
  answerEn: string
  order?: number
}

/** Homepage FAQ items ordered for display, resolved to the given locale. */
export async function getFaqItems(locale: Locale): Promise<{ q: string; a: string }[]> {
  const items: SanityFaqItem[] = await client.fetch(
    `*[_type == "faqItem"] | order(order asc) {
      _id,
      questionAr,
      questionEn,
      answerAr,
      answerEn,
      order
    }`,
    {},
    { next: { revalidate: false, tags: ['faqItems'] } }
  )
  return items
    .map((item) => ({
      q: locale === 'ar' ? item.questionAr : item.questionEn,
      a: locale === 'ar' ? item.answerAr : item.answerEn,
    }))
    .filter((i) => i.q?.trim() && i.a?.trim())
}

// ─────────────────────────────────────────────────────────────────────────────
// Homepage featured picks
// ─────────────────────────────────────────────────────────────────────────────

export type SanityFeaturedPick = {
  _id: string
  badgeAr: string
  badgeEn: string
  badgeColor?: string
  titleAr: string
  titleEn: string
  specsAr?: string
  specsEn?: string
  verdictAr?: string
  verdictEn?: string
  rating?: number
  postRefAr?: { slug: { current: string } } | null
  postRefEn?: { slug: { current: string } } | null
  order?: number
}

/** Homepage "Top Picks" ribbon items ordered for display. */
export async function getFeaturedPicks(): Promise<SanityFeaturedPick[]> {
  return client.fetch(
    `*[_type == "featuredPick"] | order(order asc) {
      _id,
      badgeAr,
      badgeEn,
      badgeColor,
      titleAr,
      titleEn,
      specsAr,
      specsEn,
      verdictAr,
      verdictEn,
      rating,
      order,
      "postRefAr": postRefAr-> { slug },
      "postRefEn": postRefEn-> { slug }
    }`,
    {},
    { next: { revalidate: false, tags: ['featuredPicks'] } }
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Static pages (About / Privacy / Terms / Disclosure)
// ─────────────────────────────────────────────────────────────────────────────

export type SanityStaticPageSection = {
  headingAr: string
  headingEn: string
  paragraphsAr?: string[]
  paragraphsEn?: string[]
}

export type SanityStaticPage = {
  _id: string
  key: string
  titleAr: string
  titleEn: string
  descriptionAr?: string
  descriptionEn?: string
  introAr?: string
  introEn?: string
  sections?: SanityStaticPageSection[]
}

/** Fetch a static page (about/privacy/terms/disclosure) by its key. */
export const getStaticPage = cache(
  async (key: string): Promise<SanityStaticPage | null> => {
    return client.fetch(
      `*[_type == "staticPage" && key == $key][0] {
        _id,
        key,
        titleAr,
        titleEn,
        descriptionAr,
        descriptionEn,
        introAr,
        introEn,
        sections[] {
          headingAr,
          headingEn,
          paragraphsAr,
          paragraphsEn
        }
      }`,
      { key },
      { next: { revalidate: false, tags: ['staticPages'] } }
    )
  }
)
