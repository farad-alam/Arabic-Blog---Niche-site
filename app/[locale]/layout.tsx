import type { ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { type Locale, locales } from '@/lib/i18n'
import { baseMetadata } from '@/lib/seo'
import { preloadFont } from '@/lib/fonts'
import { buildThemeCss, themeColor } from '@/lib/theme'
import { getSiteName, getTwitterHandle } from '@/lib/site'
import { getImageUrl } from '@/sanity/image'
import { getSiteSettings } from '@/sanity/queries'
import NavbarWrapper from '@/components/layout/NavbarWrapper'
import FooterWrapper from '@/components/layout/FooterWrapper'
import AnalyticsScripts from '@/components/analytics/AnalyticsScripts'
import '@/styles/globals.css'

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateViewport(): Promise<Viewport> {
  const settings = await getSiteSettings()
  return { themeColor: themeColor(settings?.theme), width: 'device-width', initialScale: 1 }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const l = (locales.includes(locale as Locale) ? locale : 'ar') as Locale
  const settings = await getSiteSettings()

  const siteName = getSiteName(settings, l)

  const title =
    l === 'ar'
      ? settings?.seoTitleAr || siteName
      : settings?.seoTitleEn || siteName

  const description =
    l === 'ar'
      ? settings?.seoDescriptionAr || ''
      : settings?.seoDescriptionEn || ''

  const faviconUrl = settings?.favicon?.asset?.url || '/icon.png'
  const appleTouchIconUrl = settings?.appleTouchIcon?.asset?.url || '/icon.png'
  // Crop to a true 1200x630 so the declared og:image dimensions match the file
  // (Sanity's default fit=clip would serve a smaller, differently-proportioned image).
  const ogImageUrl =
    getImageUrl(settings?.seoImage, { width: 1200, height: 630, crop: true }) ||
    '/opengraph-image.png'

  return {
    ...baseMetadata,
    title: {
      template: `%s | ${siteName}`,
      default: title,
    },
    description,
    icons: {
      icon: [
        { url: faviconUrl },
      ],
      apple: [
        { url: appleTouchIconUrl },
      ],
    },
    openGraph: {
      title,
      description,
      siteName,
      locale: l === 'ar' ? 'ar_SA' : 'en_US',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
      // Only emit twitter:creator for a real handle — "@" alone is invalid
      creator: getTwitterHandle(settings),
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!locales.includes(locale as Locale)) {
    notFound()
  }

  const isRtl = locale === 'ar'

  // Fetch siteSettings once — React cache() ensures this is shared with
  // NavbarWrapper, FooterWrapper, and AnalyticsScripts without extra API calls.
  const settings = await getSiteSettings()

  return (
    <html
      lang={locale}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <head>
        {/* Theme (colours, fonts, corners) from Site Settings → Theme. Written on the
            server into the cached page: no colour flash and no client JavaScript. */}
        <style id="site-theme" dangerouslySetInnerHTML={{ __html: buildThemeCss(settings?.theme) }} />
        <link
          rel="preload"
          href={preloadFont(settings?.theme, isRtl ? 'ar' : 'en')}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {/* ── Verification meta tags (from Sanity) ─────────────────────── */}
        {settings?.gscVerification && (
          <meta name="google-site-verification" content={settings.gscVerification} />
        )}
        {settings?.bingVerification && (
          <meta name="msvalidate.01" content={settings.bingVerification} />
        )}
      </head>
      <body>
        <NavbarWrapper locale={locale as Locale} />
        <div className="pt-16">
          {children}
        </div>
        <FooterWrapper locale={locale as Locale} />

        {/*
          Analytics scripts — sourced from Sanity Site Settings.
          Only scripts with a value set in Sanity are injected.
          All use afterInteractive strategy — zero impact on LCP/FCP.
        */}
        <AnalyticsScripts />
      </body>
    </html>
  )
}
