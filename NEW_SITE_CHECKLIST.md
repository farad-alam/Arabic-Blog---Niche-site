# New Arabic site checklist

Every site is this same repo deployed as its own Cloudflare Worker, with its own Sanity
project for content. You never edit code for a new site: everything that differs between
sites is in Sanity → **Site Settings**.

## 1. Sanity project

1. sanity.io/manage → Create project. Plan Free, dataset `production`, visibility Public.
2. Copy the **Project ID**.

## 2. Cloudflare Worker

1. Workers & Pages → Create → Import a repository → this repo, branch `main`.
2. Worker name: e.g. `coffeeksa`. Build command `npm run cf:build`. Deploy command `npm run cf:ship`.
3. Add these **build variables before the first build** (the build stops with a clear message if one is missing):

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<worker>.<subdomain>.workers.dev`, or the final `https://domain` if it is already on Cloudflare. No trailing slash |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | the Project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` |
| `CF_WORKER_NAME` | the Worker name, exactly |
| `CF_CACHE` | leave out for R2 (recommended). `kv` only for a test site without R2 |
| `CF_ROUTE` | only when the domain is already on Cloudflare: the bare domain, e.g. `coffeeksa.site` |

4. Deploy. The first build takes about 3 minutes.

## 3. Connect Sanity and the site

1. Sanity → API → **CORS origins**: add the site address, tick Allow credentials.
2. Sanity → API → **Webhooks** → Create:
   - URL `<site>/api/revalidate`, dataset `production`, trigger on Create, Update, Delete, method POST, drafts off
   - Filter: `_type in ["post","category","author","staticPage","siteSettings","faqItem","featuredPick"]`
   - Projection: `{ _type, _id, language, "slug": slug.current, "categoryId": category._ref, "prevSlug": before().slug.current, "prevCategoryId": before().category._ref }`
   - Secret: a long random string
3. Cloudflare → Worker → Settings → Variables and secrets (the runtime list, not Build): add
   `SANITY_WEBHOOK_SECRET`, type **Secret**, the same string. Deploy.

Check: a POST to `<site>/api/revalidate` with no signature answers `401` (good). `500` means the secret is missing.

## 4. Site Settings (in `<site>/studio`)

- **Site Identity:** Arabic and English site name, logo, favicon.
- **Theme:** colour preset or your own brand colour, background style, Arabic heading font,
  Arabic body font, English font, corner style.
- **Homepage & Footer:** hero text, trust line, footer text.
- **Contact Details**, **SEO**, **Social Links**.
- **Analytics & Tools:** GA4, Search Console, Bing verification, **Bing IndexNow key**, Clarity,
  AdSense publisher ID and ad unit IDs, extra ads.txt lines, Amazon Associates tag.

Publish. The live site shows the change a few seconds later, with no rebuild.

## 5. Content

- Create the first **Author** and the **Categories** (Arabic and English title and slug, emoji icon).
- About, Privacy, Terms and Affiliate Disclosure pages are built in and use the site's name and
  contact email. They are general templates, not legal advice: read them before launch. To change
  one, create a Static Page with the same key in Studio.
- Homepage FAQ and Top Picks stay hidden until you add items.
- Article slugs are Arabic (`افضل-مكائن-القهوة`): no diacritics, hyphens between words.

## 6. Checks

- `/ar` loads with the right colours and fonts. `/` redirects to `/ar`.
- `/robots.txt`, `/sitemap.xml`, `/ads.txt` (after AdSense ID), `/indexnow-key.txt` (after the key).
- Sanity → Webhooks → Attempts show HTTP 200. `401` = the two secrets differ.

## How pages stay cheap on CPU

Each page is rendered once, stored in R2 (or KV) and then served from the cache. A page is
rendered again only when the Sanity webhook says its content changed, and only the pages that
show that content: editing one article does not re-render the other articles. Bot probes
(`/.env`, `/wp-login.php`…), `/` → `/ar`, and `www` → apex redirects are answered by the
gatekeeper before Next.js starts. Images are resized by Sanity's or Cloudinary's CDN, never by
the Worker.

Each deploy stores a fresh set of pages. `scripts/clean-old-cache.ts` then deletes the sets in R2
older than the previous deploy (look for "Old page cache" in the deploy log).

## Local testing without Sanity

```bash
node --import tsx scripts/dev/mock-sanity.ts &     # demo data with Arabic slugs on :4455
printf 'SANITY_WEBHOOK_SECRET=test\nSANITY_API_HOST=http://localhost:4455\n' > .dev.vars
SANITY_API_HOST=http://localhost:4455 NEXT_PUBLIC_SANITY_PROJECT_ID=demo \
NEXT_PUBLIC_SITE_URL=http://localhost:8787 CF_WORKER_NAME=test CF_CACHE=kv npm run cf:preview
```
