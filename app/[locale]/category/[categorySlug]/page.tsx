import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { normalizeSlug } from '@/lib/cache-tags'
import { type Locale, locales } from '@/lib/i18n'
import { getCategoryBySlug, getPostsByCategory, getAllCategorySlugs } from '@/sanity/queries'
import { breadcrumbSchema, BASE_URL } from '@/lib/schema'
import PostGrid from '@/components/blog/PostGrid'

// Static HTML, cached until the Sanity webhook fires revalidateTag('categories') / `category-${id}`.
export const revalidate = false

export async function generateStaticParams() {
  const slugs = await getAllCategorySlugs()
  return locales.flatMap((locale) =>
    slugs.map((s) => ({ locale, categorySlug: locale === 'ar' ? s.slugAr : s.slugEn }))
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; categorySlug: string }>
}): Promise<Metadata> {
  const { locale, categorySlug: rawSlug } = await params
  const categorySlug = normalizeSlug(rawSlug)
  if (!locales.includes(locale as Locale)) return {}
  const category = await getCategoryBySlug(categorySlug, locale as Locale)
  if (!category) return {}

  const title = locale === 'ar' ? category.titleAr : category.titleEn
  const description = locale === 'ar' ? category.descriptionAr : category.descriptionEn

  // By default category pages are kept OUT of Google's index (navigation for
  // visitors; the articles are what should rank). "follow" lets link value still
  // flow through. Noindex pages are not in the sitemap and carry no hreflang.
  // When the editor ticks "Let Google index this category page" in Studio, the page
  // becomes indexable, joins the sitemap and gets hreflang to its other-language twin.
  if (!category.indexable) {
    return {
      title,
      description,
      robots: { index: false, follow: true },
      alternates: { canonical: `/${locale}/category/${categorySlug}` },
    }
  }
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/category/${categorySlug}`,
      languages: {
        ar: `/ar/category/${category.slugAr.current}`,
        en: `/en/category/${category.slugEn.current}`,
        'x-default': `/ar/category/${category.slugAr.current}`,
      },
    },
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; categorySlug: string }>
}) {
  const { locale, categorySlug: rawSlug } = await params
  const categorySlug = normalizeSlug(rawSlug)
  if (!locales.includes(locale as Locale)) notFound()

  const l = locale as Locale
  const category = await getCategoryBySlug(categorySlug, l)
  if (!category) notFound()
  
  const posts = await getPostsByCategory(category._id, l)

  const title = l === 'ar' ? category.titleAr : category.titleEn
  const description = l === 'ar' ? category.descriptionAr : category.descriptionEn

  const crumbs = [
    { name: l === 'ar' ? 'الرئيسية' : 'Home', url: `${BASE_URL}/${l}` },
    { name: title, url: `${BASE_URL}/${l}/category/${categorySlug}` },
  ]

  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(crumbs)) }}
    />
    <main className="min-h-screen bg-surface-base pt-12 pb-24">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl bg-surface-card border border-surface-border flex items-center justify-center text-3xl">
            {category.icon}
          </div>
          <div>
            <h1 className="font-arabic-heading font-bold text-3xl md:text-4xl text-text-primary">
              {title}
            </h1>
            {description && (
              <p className="text-text-muted mt-2 max-w-2xl text-sm md:text-base leading-relaxed">
                {description}
              </p>
            )}
          </div>
        </div>
      </header>
      
      <section aria-label={l === 'ar' ? 'مقالات القسم' : 'Category Articles'}>
        <PostGrid locale={l} posts={posts} title={l === 'ar' ? 'مقالات القسم' : 'Category Articles'} />
      </section>
    </main>
    </>
  )
}
