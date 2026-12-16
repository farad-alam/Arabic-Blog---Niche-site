/**
 * Copies the font files listed in lib/fonts.ts from their @fontsource packages into
 * public/fonts/ (committed to the repo). Only needed when you add or update a font:
 *
 *   npm run sync-fonts
 */
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { ARABIC_FONTS, LATIN_FONTS, fontFiles } from '../lib/fonts'

const out = join(process.cwd(), 'public', 'fonts')
mkdirSync(out, { recursive: true })

let copied = 0
for (const font of [...ARABIC_FONTS, ...LATIN_FONTS]) {
  for (const { url } of fontFiles(font)) {
    const name = basename(url)
    const from = join(process.cwd(), 'node_modules', font.pkg, 'files', name)
    if (!existsSync(from)) {
      console.error(`Missing ${from}. Install ${font.pkg}`)
      process.exitCode = 1
      continue
    }
    copyFileSync(from, join(out, name))
    copied++
  }
}
console.log(`Copied ${copied} font files to public/fonts`)
