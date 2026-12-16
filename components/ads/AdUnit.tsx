'use client'

import { useEffect, useRef } from 'react'

/**
 * One AdSense ad unit. The <ins> tag alone shows nothing: AdSense fills it only
 * after a push() call, which has to run in the browser, once per unit.
 */
export default function AdUnit({ client, slot, className }: { client: string; slot: string; className?: string }) {
  const pushed = useRef(false)
  useEffect(() => {
    if (pushed.current) return
    pushed.current = true
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] }
      ;(w.adsbygoogle = w.adsbygoogle || []).push({})
    } catch {
      /* ad blocker or script not loaded: leave the space empty */
    }
  }, [])
  return (
    <ins
      className={`adsbygoogle block ${className ?? ''}`}
      style={{ display: 'block' }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  )
}
