/**
 * Curated, self-hosted fonts. Nothing is downloaded from Google at build or run time
 * (that download is what used to break Cloudflare builds). A site picks its fonts in
 * Sanity → Site Settings → Theme, and only the fonts it uses are sent to its visitors.
 *
 * To add a font: install its @fontsource package, add a row below, then run
 * `npm run sync-fonts` (copies the files into public/fonts) and commit them.
 */
export interface FontOption {
  id: string
  label: string
  script: 'arabic' | 'latin'
  /** CSS family name declared in @font-face */
  family: string
  /** npm package holding the files */
  pkg: string
  /** File prefix in /public/fonts */
  file: string
  /** Variable font: its weight range, e.g. "200 1000" */
  range?: string
  /** Static font: the weights we ship */
  weights?: number[]
  fallback: string
}

const SANS = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif"
const SERIF = "Georgia, 'Times New Roman', serif"

export const ARABIC_FONTS: FontOption[] = [
  { id: 'cairo', label: 'Cairo (modern, clear)', script: 'arabic', family: 'Cairo Variable', pkg: '@fontsource-variable/cairo', file: 'cairo', range: '200 1000', fallback: SANS },
  { id: 'tajawal', label: 'Tajawal (light, friendly)', script: 'arabic', family: 'Tajawal', pkg: '@fontsource/tajawal', file: 'tajawal', weights: [400, 500, 700, 800], fallback: SANS },
  { id: 'readex-pro', label: 'Readex Pro (wide, tech)', script: 'arabic', family: 'Readex Pro Variable', pkg: '@fontsource-variable/readex-pro', file: 'readex-pro', range: '160 700', fallback: SANS },
  { id: 'almarai', label: 'Almarai (news style)', script: 'arabic', family: 'Almarai', pkg: '@fontsource/almarai', file: 'almarai', weights: [400, 700, 800], fallback: SANS },
  { id: 'ibm-plex-arabic', label: 'IBM Plex Sans Arabic (professional)', script: 'arabic', family: 'IBM Plex Sans Arabic', pkg: '@fontsource/ibm-plex-sans-arabic', file: 'ibm-plex-sans-arabic', weights: [400, 500, 600, 700], fallback: SANS },
  { id: 'noto-kufi', label: 'Noto Kufi Arabic (bold headings)', script: 'arabic', family: 'Noto Kufi Arabic Variable', pkg: '@fontsource-variable/noto-kufi-arabic', file: 'noto-kufi-arabic', range: '100 900', fallback: SANS },
  { id: 'noto-sans-arabic', label: 'Noto Sans Arabic (neutral)', script: 'arabic', family: 'Noto Sans Arabic Variable', pkg: '@fontsource-variable/noto-sans-arabic', file: 'noto-sans-arabic', range: '100 900', fallback: SANS },
  { id: 'el-messiri', label: 'El Messiri (elegant headings)', script: 'arabic', family: 'El Messiri Variable', pkg: '@fontsource-variable/el-messiri', file: 'el-messiri', range: '400 700', fallback: SANS },
  { id: 'noto-naskh', label: 'Noto Naskh Arabic (classic, book style)', script: 'arabic', family: 'Noto Naskh Arabic Variable', pkg: '@fontsource-variable/noto-naskh-arabic', file: 'noto-naskh-arabic', range: '400 700', fallback: SERIF },
]

export const LATIN_FONTS: FontOption[] = [
  { id: 'outfit', label: 'Outfit', script: 'latin', family: 'Outfit Variable', pkg: '@fontsource-variable/outfit', file: 'outfit', range: '100 900', fallback: SANS },
  { id: 'inter', label: 'Inter', script: 'latin', family: 'Inter Variable', pkg: '@fontsource-variable/inter', file: 'inter', range: '100 900', fallback: SANS },
  { id: 'dm-sans', label: 'DM Sans', script: 'latin', family: 'DM Sans Variable', pkg: '@fontsource-variable/dm-sans', file: 'dm-sans', range: '100 1000', fallback: SANS },
  { id: 'jakarta', label: 'Plus Jakarta Sans', script: 'latin', family: 'Plus Jakarta Sans Variable', pkg: '@fontsource-variable/plus-jakarta-sans', file: 'plus-jakarta-sans', range: '200 800', fallback: SANS },
]

export const DEFAULT_ARABIC_HEADING = 'cairo'
export const DEFAULT_ARABIC_BODY = 'tajawal'
export const DEFAULT_LATIN = 'outfit'

export interface FontChoice {
  arabicHeadingFont?: string
  arabicBodyFont?: string
  latinFont?: string
}

const find = (list: FontOption[], id: string | undefined, fallbackId: string): FontOption =>
  list.find((f) => f.id === id) ?? list.find((f) => f.id === fallbackId)!

export function resolveFonts(choice: FontChoice | undefined) {
  return {
    heading: find(ARABIC_FONTS, choice?.arabicHeadingFont, DEFAULT_ARABIC_HEADING),
    body: find(ARABIC_FONTS, choice?.arabicBodyFont, DEFAULT_ARABIC_BODY),
    latin: find(LATIN_FONTS, choice?.latinFont, DEFAULT_LATIN),
  }
}

// The same unicode-range split Google Fonts uses, so a visitor downloads the Arabic
// file only on pages with Arabic text and the Latin file only when Latin text appears.
const RANGES = {
  arabic:
    'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC',
  latin:
    'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
}

/** Files of one font: [url, css weight] pairs. */
export function fontFiles(font: FontOption): { url: string; weight: string }[] {
  if (font.range) return [{ url: `/fonts/${font.file}-${font.script}-wght-normal.woff2`, weight: font.range }]
  return (font.weights ?? []).map((w) => ({ url: `/fonts/${font.file}-${font.script}-${w}-normal.woff2`, weight: String(w) }))
}

/** @font-face rules for only the fonts in use (rendered into the theme <style> on the server). */
export function fontFaceCss(fonts: FontOption[]): string {
  const unique = fonts.filter((f, i) => fonts.findIndex((g) => g.id === f.id) === i)
  return unique
    .flatMap((f) =>
      fontFiles(f).map(
        ({ url, weight }) =>
          `@font-face{font-family:'${f.family}';font-style:normal;font-display:swap;font-weight:${weight};src:url(${url}) format('woff2');unicode-range:${RANGES[f.script]}}`,
      ),
    )
    .join('')
}

/** The one file worth preloading on a page of this language (body text, regular weight). */
export function preloadFont(choice: FontChoice | undefined, locale: 'ar' | 'en'): string {
  const { body, latin } = resolveFonts(choice)
  return fontFiles(locale === 'ar' ? body : latin)[0].url
}
