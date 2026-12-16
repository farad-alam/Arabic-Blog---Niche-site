/**
 * next/image loader for the whole site. Images are resized by the service that
 * already hosts them, so the Worker never spends CPU on images and no Cloudflare
 * Images plan is needed.
 *  - Sanity CDN:  ?w=…&auto=format
 *  - Cloudinary:  /upload/f_auto,q_auto,w_…/
 *  - Anything else (a pasted Amazon or Unsplash URL): returned untouched.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith('https://cdn.sanity.io/')) {
    const url = new URL(src)
    // A fixed-size crop (w + h) keeps its shape: scale the height with the width.
    const w = Number(url.searchParams.get('w'))
    const h = Number(url.searchParams.get('h'))
    if (w && h) url.searchParams.set('h', String(Math.round((h * width) / w)))
    url.searchParams.set('w', String(width))
    url.searchParams.set('q', String(quality ?? 75))
    url.searchParams.set('auto', 'format')
    url.searchParams.delete('fm')
    if (!url.searchParams.has('fit')) url.searchParams.set('fit', 'max')
    return url.toString()
  }
  if (src.startsWith('https://res.cloudinary.com/') && src.includes('/upload/')) {
    const [head, tail] = src.split('/upload/')
    const rest = tail.split('/')
    // Drop a transformation segment that is already there (e.g. "f_auto,q_auto,w_1200,h_675,c_fill")
    const had = /^[a-z]{1,3}_[^/]+(,[a-z]{1,3}_[^/]+)*$/.test(rest[0]) ? rest.shift()! : ''
    const wOld = Number(/(?:^|,)w_(\d+)/.exec(had)?.[1])
    const hOld = Number(/(?:^|,)h_(\d+)/.exec(had)?.[1])
    const parts = ['f_auto', 'q_auto', `w_${width}`]
    if (wOld && hOld) parts.push(`h_${Math.round((hOld * width) / wOld)}`, 'c_fill')
    return `${head}/upload/${parts.join(',')}/${rest.join('/')}`
  }
  return src
}
