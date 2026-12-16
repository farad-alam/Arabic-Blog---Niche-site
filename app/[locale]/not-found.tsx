import Link from 'next/link'

/**
 * 404 page for anything under /ar or /en (a wrong or deleted article address).
 * Next.js gives this file no language, so the short message is shown in both.
 */
export default function NotFound() {
  return (
    <main className="min-h-[70vh] bg-surface-base flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <p className="font-heading font-bold text-7xl text-brand-primary mb-4">404</p>
        <h1 className="font-arabic-heading font-bold text-2xl text-text-primary mb-2" lang="ar" dir="rtl">
          الصفحة غير موجودة
        </h1>
        <p className="text-text-muted mb-8" lang="en" dir="ltr">
          This page could not be found.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/ar"
            className="inline-flex items-center min-h-touch px-5 rounded-lg bg-brand-primary text-text-inverse font-arabic-heading font-bold hover:bg-brand-dark transition-colors"
          >
            الرئيسية
          </Link>
          <Link
            href="/en"
            className="inline-flex items-center min-h-touch px-5 rounded-lg border border-surface-border bg-surface-card text-text-primary font-heading font-semibold hover:bg-surface-hover transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </main>
  )
}
