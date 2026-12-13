'use client'

import { useState } from 'react'
import Image from 'next/image'

/** Extract the 11-character video id from watch / youtu.be / embed / shorts URLs. */
export function getYouTubeId(url: string | undefined): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0]
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v')
      else {
        const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/?]+)/)
        id = m?.[1] ?? null
      }
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

/**
 * Lite YouTube embed: only the thumbnail is loaded with the page. The real
 * iframe (from youtube-nocookie.com) is created on click, so YouTube's heavy
 * scripts never hurt page speed.
 */
export default function YouTubeLite({
  url,
  title,
  locale = 'ar',
}: {
  url: string
  title?: string
  locale?: 'ar' | 'en'
}) {
  const id = getYouTubeId(url)
  const [playing, setPlaying] = useState(false)
  if (!id) return null

  const label = title || (locale === 'ar' ? 'فيديو' : 'Video')
  return (
    <figure className="my-7 md:my-8">
      <div className="relative w-full aspect-video overflow-hidden rounded-xl border border-surface-border bg-black" dir="ltr">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={label}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={locale === 'ar' ? `تشغيل الفيديو: ${label}` : `Play video: ${label}`}
            className="group absolute inset-0 w-full h-full"
          >
            <Image
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 720px"
              className="object-cover"
              loading="lazy"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
              <span className="flex h-14 w-20 items-center justify-center rounded-2xl bg-red-600 shadow-lg group-hover:bg-red-700 transition-colors">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="white" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </button>
        )}
      </div>
      {title && (
        <figcaption className="text-text-muted text-xs md:text-sm text-center mt-2.5">{title}</figcaption>
      )}
    </figure>
  )
}
