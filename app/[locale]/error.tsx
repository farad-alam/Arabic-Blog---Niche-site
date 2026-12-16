'use client'

/** Shown if a page fails to render (for example Sanity is unreachable for a moment). */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-[70vh] bg-surface-base flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <h1 className="font-arabic-heading font-bold text-2xl text-text-primary mb-2" lang="ar" dir="rtl">
          حدث خطأ مؤقت
        </h1>
        <p className="text-text-muted mb-8" lang="en" dir="ltr">
          Something went wrong. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center min-h-touch px-5 rounded-lg bg-brand-primary text-text-inverse font-bold hover:bg-brand-dark transition-colors"
        >
          إعادة المحاولة · Try again
        </button>
      </div>
    </main>
  )
}
