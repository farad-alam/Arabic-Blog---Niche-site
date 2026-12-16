import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    // Images are resized by Sanity's / Cloudinary's own CDN (see lib/image-loader.ts),
    // so the Next.js optimizer is skipped. That keeps the Worker small, costs no CPU
    // and needs no Cloudflare Images plan.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
  },
  // "/" → "/ar" is answered by the gatekeeper in the Worker (lib/gatekeeper.ts) before
  // Next.js starts; app/page.tsx does the same for local `next dev`.
}

export default nextConfig
