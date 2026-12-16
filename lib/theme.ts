import { fontFaceCss, resolveFonts, type FontChoice } from './fonts'

/**
 * Theme = a colour preset (or your own brand colour) + background style + fonts +
 * corner roundness, all picked in Sanity → Site Settings → Theme.
 *
 * It is turned into CSS variables on the server and written into <head>, so there is
 * no colour flash, no client JavaScript, and no rebuild when the theme changes.
 * The pages that carry it are cached, so this runs only when a page is re-rendered.
 */

export type SurfaceStyle = 'warm' | 'cool' | 'white'
export type RadiusStyle = 'sharp' | 'soft' | 'round'

export interface ThemePreset {
  label: string
  primary: string
  surface: SurfaceStyle
}

export const THEME_PRESETS: Record<string, ThemePreset> = {
  green: { label: 'Green (default)', primary: '#006C35', surface: 'warm' },
  emerald: { label: 'Emerald teal', primary: '#0f766e', surface: 'warm' },
  ocean: { label: 'Ocean blue', primary: '#0369a1', surface: 'cool' },
  indigo: { label: 'Indigo', primary: '#4338ca', surface: 'cool' },
  violet: { label: 'Violet', primary: '#6d28d9', surface: 'cool' },
  crimson: { label: 'Crimson red', primary: '#be123c', surface: 'warm' },
  sunset: { label: 'Sunset orange', primary: '#c2410c', surface: 'warm' },
  coffee: { label: 'Coffee brown', primary: '#7b4a2d', surface: 'warm' },
  gold: { label: 'Desert gold', primary: '#92600a', surface: 'warm' },
  slate: { label: 'Slate (neutral)', primary: '#1e293b', surface: 'white' },
}

export const DEFAULT_PRESET = 'green'

export interface ThemeSettings extends FontChoice {
  preset?: string
  primary?: string
  surface?: string
  radius?: string
}

// ── colour maths ────────────────────────────────────────────────────────────

const HEX = /^#[0-9a-f]{6}$/i
type RGB = [number, number, number]

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h = 0
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h / 6, s, l]
}

function hslToRgb([h, s, l]: [number, number, number]): RGB {
  if (s === 0) {
    const v = Math.round(l * 255)
    return [v, v, v]
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const f = (t: number) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return [Math.round(f(h + 1 / 3) * 255), Math.round(f(h) * 255), Math.round(f(h - 1 / 3) * 255)]
}

/** Lighten (+) or darken (−) a colour by a fraction of lightness. */
function shade(rgb: RGB, delta: number): RGB {
  const [h, s, l] = rgbToHsl(rgb)
  return hslToRgb([h, s, Math.min(0.97, Math.max(0.04, l + delta))])
}

function luminance([r, g, b]: RGB): number {
  const f = (c: number) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

/**
 * The design puts white text on the brand colour and brand-coloured text on light
 * backgrounds. A bright custom colour (yellow, light orange) would be unreadable, so
 * it is darkened step by step until white text on it passes WCAG AA (4.5:1).
 */
function readable(rgb: RGB): RGB {
  let c = rgb
  for (let i = 0; i < 40 && 1.05 / (luminance(c) + 0.05) < 4.5; i++) c = shade(c, -0.02)
  return c
}

const str = (rgb: RGB) => rgb.join(' ')

// ── surfaces & radius ───────────────────────────────────────────────────────

const SURFACES: Record<SurfaceStyle, Record<string, string>> = {
  warm: {
    '--surface-base': '250 248 245',
    '--surface-raised': '244 240 234',
    '--surface-card': '255 255 255',
    '--surface-border': '232 226 217',
    '--surface-hover': '240 235 227',
    '--text-primary': '28 25 23',
    '--text-muted': '107 101 96',
  },
  cool: {
    '--surface-base': '248 250 252',
    '--surface-raised': '241 245 249',
    '--surface-card': '255 255 255',
    '--surface-border': '226 232 240',
    '--surface-hover': '237 242 247',
    '--text-primary': '15 23 42',
    '--text-muted': '88 101 122',
  },
  white: {
    '--surface-base': '255 255 255',
    '--surface-raised': '249 250 251',
    '--surface-card': '255 255 255',
    '--surface-border': '229 231 235',
    '--surface-hover': '243 244 246',
    '--text-primary': '17 24 39',
    '--text-muted': '95 102 116',
  },
}

const RADII: Record<RadiusStyle, Record<string, string>> = {
  sharp: { '--r-sm': '2px', '--r-md': '3px', '--r-lg': '4px', '--r-xl': '6px', '--r-2xl': '6px', '--r-3xl': '8px' },
  soft: { '--r-sm': '3px', '--r-md': '8px', '--r-lg': '16px', '--r-xl': '24px', '--r-2xl': '16px', '--r-3xl': '24px' },
  round: { '--r-sm': '6px', '--r-md': '12px', '--r-lg': '20px', '--r-xl': '28px', '--r-2xl': '22px', '--r-3xl': '32px' },
}

// ── public API ──────────────────────────────────────────────────────────────

export function resolveTheme(theme: ThemeSettings | undefined | null) {
  const preset = THEME_PRESETS[theme?.preset ?? ''] ?? THEME_PRESETS[DEFAULT_PRESET]
  const primary = theme?.primary && HEX.test(theme.primary.trim()) ? theme.primary.trim() : preset.primary
  const surface = (['warm', 'cool', 'white'].includes(theme?.surface ?? '') ? theme!.surface : preset.surface) as SurfaceStyle
  const radius = (['sharp', 'soft', 'round'].includes(theme?.radius ?? '') ? theme!.radius : 'soft') as RadiusStyle
  return { primary, surface, radius }
}

/** The brand colour as it is really used (after the readability fix), as a hex string. */
export function themeColor(theme: ThemeSettings | undefined | null): string {
  const [r, g, b] = readable(hexToRgb(resolveTheme(theme).primary))
  return '#' + [r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')
}

/** @font-face rules + CSS variables for :root. Only validated values are interpolated. */
export function buildThemeCss(theme: ThemeSettings | undefined | null): string {
  const { primary, surface, radius } = resolveTheme(theme)
  const p = readable(hexToRgb(primary))
  const fonts = resolveFonts(theme ?? undefined)

  const vars: Record<string, string> = {
    '--brand-primary': str(p),
    '--brand-dark': str(shade(p, -0.05)),
    '--brand-deep': str(shade(p, -0.1)),
    '--brand-mid': str(shade(p, 0.04)),
    '--brand-gradient': str(shade(p, 0.09)),
    '--brand-light': str(p),
    ...SURFACES[surface],
    ...RADII[radius],
    '--font-latin': `'${fonts.latin.family}', ${fonts.latin.fallback}`,
    // Latin words and digits inside Arabic text use the Latin font, then the system font.
    '--font-arabic-heading': `'${fonts.heading.family}', '${fonts.latin.family}', ${fonts.heading.fallback}`,
    '--font-arabic-body': `'${fonts.body.family}', '${fonts.latin.family}', ${fonts.body.fallback}`,
  }

  return `${fontFaceCss([fonts.heading, fonts.body, fonts.latin])}:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';')}}`
}
