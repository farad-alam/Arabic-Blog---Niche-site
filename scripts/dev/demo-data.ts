/**
 * Fictional demo content for scripts/dev/mock-sanity.ts, so the whole site (Arabic
 * slugs included) can be built and tested offline without a Sanity project.
 */
type Doc = Record<string, unknown> & { _id: string; _type: string }

let counter = 0
const k = () => `k${(counter++).toString(36)}`
const block = (text: string, style = 'normal') => ({
  _type: 'block',
  _key: k(),
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: k(), text, marks: [] }],
})
const ref = (id: string) => ({ _type: 'reference', _ref: id })
const img = (seed: string, alt: string) => ({ externalUrl: `https://picsum.photos/seed/${seed}/1200/675`, alt })

const body = (topic: string) => [
  block(`مقدمة قصيرة عن ${topic} تشرح لماذا يهمّ هذا الموضوع القارئ.`),
  block('ما الذي تبحث عنه قبل الشراء', 'h2'),
  block('الفقرة الأولى: المواصفات الأساسية التي تصنع الفرق في الاستخدام اليومي.'),
  block('الفقرة الثانية: السعر والقيمة مقابل ما تدفعه.'),
  block('أفضل الخيارات', 'h2'),
  block('الفقرة الثالثة: مقارنة سريعة بين أشهر الخيارات المتاحة.'),
  block('الفقرة الرابعة: لمن يناسب كل خيار.'),
  block('الخلاصة', 'h2'),
  block('الفقرة الخامسة: توصيتنا النهائية باختصار.'),
  block('الفقرة السادسة: نصيحة أخيرة قبل الشراء.'),
]

const post = (id: string, language: 'ar' | 'en', title: string, slug: string, category: string, day: number, extra: Record<string, unknown> = {}): Doc => ({
  _id: id,
  _type: 'post',
  _updatedAt: `2026-11-${String(day).padStart(2, '0')}T10:00:00Z`,
  language,
  title,
  slug: { _type: 'slug', current: slug },
  excerpt: language === 'ar' ? `ملخص قصير لمقال: ${title}` : `A short summary of: ${title}`,
  mainImage: img(id, title),
  category: ref(category),
  author: ref('author-1'),
  publishedAt: `2026-11-${String(day).padStart(2, '0')}T08:00:00Z`,
  articleType: 'listicle',
  affiliateDisclosure: true,
  body: body(title),
  ...extra,
})

export function buildDemoDataset(): Doc[] {
  return [
    {
      _id: 'siteSettings',
      _type: 'siteSettings',
      siteNameAr: 'قهوة السعودية',
      siteNameEn: 'Coffee KSA',
      seoDescriptionAr: 'أدلة شراء ومقارنات لمحبي القهوة في السعودية.',
      seoDescriptionEn: 'Buying guides and comparisons for coffee lovers in Saudi Arabia.',
      contactEmail: 'hello@example.com',
      indexNowKey: 'demo1234demo1234demo1234demo1234',
      theme: { preset: 'coffee', arabicHeadingFont: 'noto-kufi', arabicBodyFont: 'ibm-plex-arabic', latinFont: 'inter', radius: 'round' },
    },
    { _id: 'author-1', _type: 'author', firstName: 'Sara', lastName: 'Ali', firstNameAr: 'سارة', lastNameAr: 'علي', slug: { current: 'sara-ali' }, shortBio: 'Coffee writer.', shortBioAr: 'كاتبة متخصصة في القهوة.' },
    { _id: 'cat-machines', _type: 'category', titleAr: 'مكائن القهوة', titleEn: 'Coffee Machines', slugAr: { current: 'مكائن-القهوة' }, slugEn: { current: 'coffee-machines' }, icon: '☕', order: 1, indexable: true },
    { _id: 'cat-beans', _type: 'category', titleAr: 'حبوب القهوة', titleEn: 'Coffee Beans', slugAr: { current: 'حبوب-القهوة' }, slugEn: { current: 'coffee-beans' }, icon: '🫘', order: 2 },
    post('post-1', 'ar', 'أفضل مكائن القهوة المنزلية في السعودية 2026', 'افضل-مكائن-القهوة-المنزلية-في-السعودية', 'cat-machines', 20, { translation: ref('post-en-1') }),
    post('post-2', 'ar', 'أفضل مطحنة قهوة للمبتدئين', 'افضل-مطحنة-قهوة-للمبتدئين', 'cat-machines', 18),
    post('post-3', 'ar', 'أفضل أنواع حبوب القهوة المختصة', 'افضل-انواع-حبوب-القهوة-المختصة', 'cat-beans', 15),
    post('post-4', 'ar', 'طريقة تحضير القهوة السعودية خطوة بخطوة مع المقادير الصحيحة ونصائح التقديم', 'طريقة-تحضير-القهوة-السعودية-خطوة-بخطوة-مع-المقادير-الصحيحة-ونصائح-التقديم-للضيوف-في-المناسبات', 'cat-beans', 12),
    post('post-en-1', 'en', 'Best Home Coffee Machines in Saudi Arabia 2026', 'best-home-coffee-machines-saudi-arabia', 'cat-machines', 20),
  ]
}
