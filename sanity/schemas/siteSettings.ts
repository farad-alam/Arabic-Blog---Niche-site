import { defineField, defineType } from 'sanity'
import { ARABIC_FONTS, LATIN_FONTS, DEFAULT_ARABIC_BODY, DEFAULT_ARABIC_HEADING, DEFAULT_LATIN } from '../../lib/fonts'
import { DEFAULT_PRESET, THEME_PRESETS } from '../../lib/theme'

export const siteSettingsSchema = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  groups: [
    { name: 'identity',  title: '🏷️ Site Identity'     },
    { name: 'theme',     title: '🎨 Theme'              },
    { name: 'homepage',  title: '🏠 Homepage & Footer'  },
    { name: 'contact',   title: '📬 Contact Details'    },
    { name: 'seo',       title: '🔍 SEO'                },
    { name: 'analytics', title: '📊 Analytics & Tools'  },
    { name: 'social',    title: '🔗 Social Links'       },
  ],
  fields: [
    // ── Site Name ──────────────────────────────────────────────────────────────
    defineField({
      name: 'siteNameAr',
      title: 'Site Name (Arabic)',
      type: 'string',
      group: 'identity',
      description: 'e.g. دليل المنتجات',
    }),
    defineField({
      name: 'siteNameEn',
      title: 'Site Name (English)',
      type: 'string',
      group: 'identity',
      description: 'e.g. Product Guide',
    }),
    defineField({
      name: 'logo',
      title: 'Site Logo (Brand Icon / Emblem)',
      type: 'image',
      group: 'identity',
      description: 'Brand logo icon shown beside the site name in the navbar and footer. SVG, WebP, or PNG with transparent background recommended.',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative Text',
          description: 'Descriptive text for accessibility and SEO. e.g. "Site logo"',
        },
      ],
    }),
    defineField({
      name: 'favicon',
      title: 'Favicon',
      type: 'image',
      group: 'identity',
      description: 'Browser tab icon. 32×32 or 48×48 PNG, SVG, or ICO file.',
    }),
    defineField({
      name: 'appleTouchIcon',
      title: 'Apple Touch Icon (Mobile Bookmarks)',
      type: 'image',
      group: 'identity',
      description: 'Square 180×180 PNG icon used when users bookmark your site to their phone home screen.',
    }),

    // ── Homepage hero ─────────────────────────────────────────────────────────
    defineField({
      name: 'heroBadgeAr',
      title: 'Hero Badge (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Small pill above the headline. Leave blank to use the default.',
    }),
    defineField({ name: 'heroBadgeEn', title: 'Hero Badge (English)', type: 'string', group: 'homepage' }),
    defineField({
      name: 'heroHeadingAr',
      title: 'Hero Headline (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Main headline. Leave blank to use the default.',
    }),
    defineField({ name: 'heroHeadingEn', title: 'Hero Headline (English)', type: 'string', group: 'homepage' }),
    defineField({
      name: 'heroHighlightAr',
      title: 'Hero Highlighted Words (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Part of the headline shown in the accent gradient.',
    }),
    defineField({ name: 'heroHighlightEn', title: 'Hero Highlighted Words (English)', type: 'string', group: 'homepage' }),
    defineField({
      name: 'heroSubheadingAr',
      title: 'Hero Sub-headline (Arabic)',
      type: 'text',
      rows: 3,
      group: 'homepage',
    }),
    defineField({ name: 'heroSubheadingEn', title: 'Hero Sub-headline (English)', type: 'text', rows: 3, group: 'homepage' }),

    // ── Homepage Top Picks ribbon ──────────────────────────────────────────
    defineField({
      name: 'picksBadgeAr',
      title: 'Top Picks Badge (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Small pill above the picks heading. e.g. اختيارات الخبراء',
    }),
    defineField({ name: 'picksBadgeEn', title: 'Top Picks Badge (English)', type: 'string', group: 'homepage' }),
    defineField({
      name: 'picksHeadingAr',
      title: 'Top Picks Heading (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Section heading shown above the featured picks ribbon.',
    }),
    defineField({ name: 'picksHeadingEn', title: 'Top Picks Heading (English)', type: 'string', group: 'homepage' }),
    defineField({
      name: 'picksSubheadingAr',
      title: 'Top Picks Sub-heading (Arabic)',
      type: 'text',
      rows: 2,
      group: 'homepage',
    }),
    defineField({ name: 'picksSubheadingEn', title: 'Top Picks Sub-heading (English)', type: 'text', rows: 2, group: 'homepage' }),
    defineField({
      name: 'picksCtaAr',
      title: 'Top Picks Button Text (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'CTA on each pick card. Default: "قراءة المراجعة والمواصفات".',
    }),
    defineField({ name: 'picksCtaEn', title: 'Top Picks Button Text (English)', type: 'string', group: 'homepage' }),

    // ── Homepage FAQ section ───────────────────────────────────────────────
    defineField({
      name: 'faqBadgeAr',
      title: 'FAQ Badge (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Small pill above the FAQ heading. e.g. الأسئلة الشائعة والأدلة',
    }),
    defineField({ name: 'faqBadgeEn', title: 'FAQ Badge (English)', type: 'string', group: 'homepage' }),
    defineField({
      name: 'faqHeadingAr',
      title: 'FAQ Heading (Arabic)',
      type: 'string',
      group: 'homepage',
    }),
    defineField({ name: 'faqHeadingEn', title: 'FAQ Heading (English)', type: 'string', group: 'homepage' }),

    // ── Trust strip (first item line) ──────────────────────────────────────
    defineField({
      name: 'trustLineAr',
      title: 'Trust Strip — Testing Line (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Text under "Hands-on testing" in the trust strip. Describe how YOU test, in your niche.',
    }),
    defineField({ name: 'trustLineEn', title: 'Trust Strip — Testing Line (English)', type: 'string', group: 'homepage' }),

    // ── Homepage layout (structure control per site) ───────────────────────
    defineField({
      name: 'homepageSections',
      title: 'Homepage Sections (order & visibility)',
      type: 'array',
      group: 'homepage',
      of: [{ type: 'string' }],
      options: {
        layout: 'tags',
        list: [
          { title: 'Latest articles', value: 'latest' },
          { title: 'Category shelves', value: 'categories' },
          { title: 'Top picks ribbon', value: 'picks' },
          { title: 'FAQ', value: 'faq' },
          { title: 'Trust strip', value: 'trust' },
        ],
      },
      description:
        'Choose which sections appear under the hero, in the order you add them (drag to reorder). ' +
        'Leave EMPTY to show all sections in the default order: latest → categories → picks → FAQ → trust. ' +
        'The hero always stays on top.',
    }),

    // ── Footer ────────────────────────────────────────────────────────────────
    defineField({
      name: 'footerAboutAr',
      title: 'Footer About Text (Arabic)',
      type: 'text',
      rows: 3,
      group: 'homepage',
    }),
    defineField({ name: 'footerAboutEn', title: 'Footer About Text (English)', type: 'text', rows: 3, group: 'homepage' }),
    defineField({
      name: 'copyrightAr',
      title: 'Copyright Text (Arabic)',
      type: 'string',
      group: 'homepage',
      description: 'Shown after the year. Default: "جميع الحقوق محفوظة."',
    }),
    defineField({
      name: 'copyrightEn',
      title: 'Copyright Text (English)',
      type: 'string',
      group: 'homepage',
      description: 'Shown after the year. Default: "All rights reserved."',
    }),

    // ── Contact details ───────────────────────────────────────────────────────
    defineField({
      name: 'contactEmail',
      title: 'Contact Email',
      type: 'string',
      group: 'contact',
      validation: (Rule) => Rule.email().warning('Enter a valid email address'),
    }),
    defineField({ name: 'contactPhone', title: 'Phone', type: 'string', group: 'contact' }),
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp Number',
      type: 'string',
      group: 'contact',
      description: 'International format, digits only. e.g. 9665XXXXXXXX',
    }),
    defineField({ name: 'addressAr', title: 'Address (Arabic)', type: 'string', group: 'contact' }),
    defineField({ name: 'addressEn', title: 'Address (English)', type: 'string', group: 'contact' }),

    // ── SEO — Arabic ─────────────────────────────────────────────────────────
    defineField({
      name: 'seoTitleAr',
      title: 'SEO Title (Arabic)',
      type: 'string',
      group: 'seo',
      description: 'Homepage meta title for Arabic. Max 60 chars.',
      validation: (Rule) => Rule.max(60).warning('Longer titles may be truncated by Google'),
    }),
    defineField({
      name: 'seoDescriptionAr',
      title: 'SEO Description (Arabic)',
      type: 'text',
      rows: 3,
      group: 'seo',
      description: 'Homepage meta description for Arabic. Max 160 chars.',
      validation: (Rule) => Rule.max(160).warning('Longer descriptions may be truncated by Google'),
    }),

    // ── SEO — English ─────────────────────────────────────────────────────────
    defineField({
      name: 'seoTitleEn',
      title: 'SEO Title (English)',
      type: 'string',
      group: 'seo',
      description: 'Homepage meta title for English. Max 60 chars.',
      validation: (Rule) => Rule.max(60).warning('Longer titles may be truncated by Google'),
    }),
    defineField({
      name: 'seoDescriptionEn',
      title: 'SEO Description (English)',
      type: 'text',
      rows: 3,
      group: 'seo',
      description: 'Homepage meta description for English. Max 160 chars.',
      validation: (Rule) => Rule.max(160).warning('Longer descriptions may be truncated by Google'),
    }),

    // ── Social / OG Image ─────────────────────────────────────────────────────
    defineField({
      name: 'seoImage',
      title: 'Default OG / Social Share Image',
      type: 'image',
      group: 'seo',
      description: 'Fallback image used when sharing on social media. 1200×630px recommended.',
      options: { hotspot: true },
    }),

    // ── Theme (colours, fonts, corners) ───────────────────────────────────────
    // Saved here, shown on the site a few seconds later. No rebuild, no code change.
    defineField({
      name: 'theme',
      title: 'Theme',
      type: 'object',
      group: 'theme',
      description: 'The look of this site. Every field is optional: empty fields use the default look.',
      fields: [
        defineField({
          name: 'preset',
          title: 'Colour preset',
          type: 'string',
          options: { list: Object.entries(THEME_PRESETS).map(([value, p]) => ({ value, title: p.label })) },
          initialValue: DEFAULT_PRESET,
        }),
        defineField({
          name: 'primary',
          title: 'Your own brand colour (optional)',
          type: 'string',
          description: 'A hex colour such as #1a73e8. It replaces the preset colour. Very light colours are darkened a little so white text on buttons stays readable.',
          validation: (r) => r.custom((v) => (!v || /^#[0-9a-fA-F]{6}$/.test(String(v).trim()) ? true : 'Use a 6-digit hex colour, for example #1a73e8')),
        }),
        defineField({
          name: 'surface',
          title: 'Background style',
          type: 'string',
          options: {
            list: [
              { value: 'warm', title: 'Warm cream' },
              { value: 'cool', title: 'Cool grey-blue' },
              { value: 'white', title: 'Pure white' },
            ],
          },
          description: 'Empty = the style that belongs to the preset.',
        }),
        defineField({
          name: 'arabicHeadingFont',
          title: 'Arabic heading font',
          type: 'string',
          options: { list: ARABIC_FONTS.map((f) => ({ value: f.id, title: f.label })) },
          initialValue: DEFAULT_ARABIC_HEADING,
        }),
        defineField({
          name: 'arabicBodyFont',
          title: 'Arabic body font',
          type: 'string',
          options: { list: ARABIC_FONTS.map((f) => ({ value: f.id, title: f.label })) },
          initialValue: DEFAULT_ARABIC_BODY,
        }),
        defineField({
          name: 'latinFont',
          title: 'English font',
          type: 'string',
          options: { list: LATIN_FONTS.map((f) => ({ value: f.id, title: f.label })) },
          initialValue: DEFAULT_LATIN,
          description: 'Used on English pages and for English words and numbers inside Arabic text.',
        }),
        defineField({
          name: 'radius',
          title: 'Corner style',
          type: 'string',
          options: {
            layout: 'radio',
            direction: 'horizontal',
            list: [
              { value: 'sharp', title: 'Sharp' },
              { value: 'soft', title: 'Soft' },
              { value: 'round', title: 'Round' },
            ],
          },
          initialValue: 'soft',
        }),
      ],
    }),

    // ── Analytics & Verification ───────────────────────────────────────────────
    // All fields below are optional. Only fill in the ones you actually use.
    // When you save here, the site automatically updates via webhook — no redeploy needed.
    defineField({
      name: 'gaId',
      title: 'Google Analytics 4 — Measurement ID',
      type: 'string',
      group: 'analytics',
      description: 'Starts with "G-". e.g. G-XXXXXXXXXX. Leave blank if not using GA4.',
      placeholder: 'G-XXXXXXXXXX',
    }),
    defineField({
      name: 'gscVerification',
      title: 'Google Search Console — Verification Code',
      type: 'string',
      group: 'analytics',
      description: 'Only the code value, not the full tag. In GSC → Settings → Ownership Verification → HTML Tag, copy only the content="..." value.',
      placeholder: 'abc123xyz',
    }),
    defineField({
      name: 'bingVerification',
      title: 'Bing Webmaster — Verification Code',
      type: 'string',
      group: 'analytics',
      description: 'Only the code value from the <meta name="msvalidate.01" content="..."> tag.',
      placeholder: 'abc123xyz',
    }),
    defineField({
      name: 'clarityId',
      title: 'Microsoft Clarity — Project ID',
      type: 'string',
      group: 'analytics',
      description: 'Free heatmaps & session recordings. Find your ID in clarity.microsoft.com → Settings.',
      placeholder: 'abcdefghij',
    }),
    defineField({
      name: 'hotjarId',
      title: 'Hotjar — Site ID (Optional)',
      type: 'string',
      group: 'analytics',
      description: 'Alternative to Clarity for heatmaps. Find in Hotjar → Settings → Tracking Code.',
      placeholder: '1234567',
    }),
    defineField({
      name: 'adsenseClient',
      title: 'Google AdSense — Publisher Client ID',
      type: 'string',
      group: 'analytics',
      description: 'Starts with "ca-pub-". Leave blank until your site is approved by AdSense. Once you save this, ads go live on the next visitor — no redeploy needed.',
      placeholder: 'ca-pub-XXXXXXXXXXXXXXXX',
    }),
    defineField({
      name: 'adSlotInArticle',
      title: 'AdSense: in-article ad unit ID (optional)',
      type: 'string',
      group: 'analytics',
      description: 'Numeric slot ID from AdSense → Ads → By ad unit. Shown inside articles on phones and tablets. Leave empty to rely on Auto ads.',
      validation: (Rule) => Rule.custom((v) => (!v || /^\d{6,20}$/.test(String(v).trim()) ? true : 'Digits only, for example 1234567890')),
    }),
    defineField({
      name: 'adSlotSidebar',
      title: 'AdSense: sidebar ad unit ID (optional)',
      type: 'string',
      group: 'analytics',
      description: 'Shown beside articles on desktop.',
      validation: (Rule) => Rule.custom((v) => (!v || /^\d{6,20}$/.test(String(v).trim()) ? true : 'Digits only, for example 1234567890')),
    }),
    defineField({
      name: 'extraAdsTxt',
      title: 'Extra ads.txt lines (optional)',
      type: 'text',
      rows: 3,
      group: 'analytics',
      description: 'The AdSense line is added to /ads.txt automatically from the Publisher ID above. Paste lines from other ad networks here, one per line.',
    }),
    defineField({
      name: 'indexNowKey',
      title: 'Bing IndexNow key',
      type: 'string',
      group: 'analytics',
      description:
        'Optional. Paste an IndexNow key (get one at bing.com/indexnow/getstarted, or use any 32 letters and digits). Once saved, the site tells Bing about every new or updated article within seconds. The key file is served at /indexnow-key.txt automatically, so there is nothing to upload. Leave empty to keep this off.',
      validation: (Rule) =>
        Rule.custom((v) => (!v || /^[a-zA-Z0-9-]{8,128}$/.test(String(v)) ? true : '8 to 128 letters, digits or hyphens, with no spaces.')),
    }),
    defineField({
      name: 'amazonTag',
      title: 'Amazon Associates — Tracking ID (tag)',
      type: 'string',
      group: 'analytics',
      description:
        'Your Associates tag for amazon.sa, e.g. mystore-21. It is added to every Amazon product link on the site (product cards, comparison tables and links inside articles). Leave blank until your Associates account is approved: links then work as they are, with no tag. Saving here updates all links, no redeploy needed.',
      placeholder: 'mystore-21',
      validation: (Rule) =>
        Rule.custom((value) => {
          if (!value) return true
          if (/\s/.test(value)) return 'The tag must not contain spaces.'
          if (!/^[A-Za-z0-9][A-Za-z0-9_-]*-\d{2,3}$/.test(value.trim()))
            return 'Unusual format. Associates tags normally look like mystore-21. Check it in your Associates account.'
          return true
        }).warning(),
    }),

    // ── Social Links ──────────────────────────────────────────────────────────
    defineField({
      name: 'twitter',
      title: 'Twitter / X Handle',
      type: 'string',
      group: 'social',
      description: 'e.g. @sitename — used in Twitter card meta tags.',
    }),
    defineField({
      name: 'facebook',
      title: 'Facebook Page URL',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'instagram',
      title: 'Instagram URL',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'youtube',
      title: 'YouTube Channel URL',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'tiktok',
      title: 'TikTok URL',
      type: 'url',
      group: 'social',
    }),
    defineField({
      name: 'pinterest',
      title: 'Pinterest URL',
      type: 'url',
      group: 'social',
    }),
  ],
})
