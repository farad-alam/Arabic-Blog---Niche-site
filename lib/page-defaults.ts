import type { SanityStaticPage } from '@/sanity/queries'

/**
 * Built-in About / Privacy / Terms / Affiliate Disclosure pages.
 *
 * A new site shows these until its owner creates the page in Sanity → Static Pages
 * (a Sanity page with the same key always wins). They use the site's own name and
 * contact email from Site Settings, so no seed script and no write token are needed
 * to launch a site.
 *
 * They are general templates, not legal advice. Read and adapt them before launch.
 */

export type InfoPageKey = 'about' | 'privacy' | 'terms' | 'disclosure'

type Ctx = { nameAr: string; nameEn: string; email?: string }

const contactAr = (c: Ctx) => (c.email ? `راسلنا على ${c.email}.` : 'تواصل معنا عبر صفحة «اتصل بنا».')
const contactEn = (c: Ctx) => (c.email ? `Email us at ${c.email}.` : 'Reach us through the Contact page.')

const PAGES: Record<InfoPageKey, (c: Ctx) => Omit<SanityStaticPage, '_id' | 'key'>> = {
  about: (c) => ({
    titleAr: 'من نحن',
    titleEn: 'About Us',
    descriptionAr: `تعرّف على ${c.nameAr}: من نحن، وكيف نختار المنتجات التي نكتب عنها.`,
    descriptionEn: `About ${c.nameEn}: who we are and how we choose the products we write about.`,
    introAr: `${c.nameAr} موقع عربي مستقل يساعدك على اختيار المنتج المناسب عبر أدلة شراء ومقارنات واضحة.`,
    introEn: `${c.nameEn} is an independent site that helps you choose the right product through clear buying guides and comparisons.`,
    sections: [
      {
        headingAr: 'ماذا نقدّم',
        headingEn: 'What we do',
        paragraphsAr: [
          'نكتب أدلة شراء ومقارنات ومقالات عملية بلغة بسيطة، تركّز على ما يهمّ المشتري فعلاً: المواصفات، السعر، وما يناسب كل استخدام.',
        ],
        paragraphsEn: [
          'We write buying guides, comparisons and practical articles in plain language, focused on what matters to a buyer: specifications, price and what suits each use.',
        ],
      },
      {
        headingAr: 'كيف نختار المنتجات',
        headingEn: 'How we choose products',
        paragraphsAr: [
          'نقارن المواصفات المعلنة من الشركات، ونقرأ تقييمات المشترين وآراءهم، ونراجع الأسعار المتاحة في المتاجر.',
          'نذكر العيوب كما نذكر المميزات، ونحدّث مقالاتنا عندما تتغيّر المنتجات أو الأسعار.',
        ],
        paragraphsEn: [
          'We compare the specifications published by manufacturers, read buyer ratings and feedback, and check the prices available in stores.',
          'We list the downsides as well as the strengths, and we update our articles when products or prices change.',
        ],
      },
      {
        headingAr: 'كيف نموّل الموقع',
        headingEn: 'How the site is funded',
        paragraphsAr: [
          'بعض الروابط في الموقع روابط تسويق بالعمولة. إذا اشتريت عبرها قد نحصل على عمولة صغيرة دون أي تكلفة إضافية عليك. هذا لا يغيّر ترشيحاتنا.',
        ],
        paragraphsEn: [
          'Some links on this site are affiliate links. If you buy through them we may earn a small commission at no extra cost to you. This does not change our recommendations.',
        ],
      },
      {
        headingAr: 'تواصل معنا',
        headingEn: 'Contact us',
        paragraphsAr: [`لديك سؤال أو ملاحظة أو تصحيح؟ ${contactAr(c)}`],
        paragraphsEn: [`Have a question, a comment or a correction? ${contactEn(c)}`],
      },
    ],
  }),

  privacy: (c) => ({
    titleAr: 'سياسة الخصوصية',
    titleEn: 'Privacy Policy',
    descriptionAr: `سياسة الخصوصية في ${c.nameAr}: ما البيانات التي تُجمع وكيف تُستخدم.`,
    descriptionEn: `${c.nameEn} privacy policy: what data is collected and how it is used.`,
    introAr: `توضّح هذه الصفحة ما البيانات التي تُجمع عند زيارتك ${c.nameAr} وكيف تُستخدم.`,
    introEn: `This page explains what data is collected when you visit ${c.nameEn} and how it is used.`,
    sections: [
      {
        headingAr: 'البيانات التي نجمعها',
        headingEn: 'Data we collect',
        paragraphsAr: [
          'لا نطلب منك إنشاء حساب ولا نجمع اسمك أو بياناتك الشخصية عند تصفّح الموقع.',
          'قد تُجمع بيانات تصفّح عامة وغير شخصية، مثل نوع المتصفح والصفحات التي زرتها والبلد، بهدف تحسين الموقع.',
        ],
        paragraphsEn: [
          'We do not ask you to create an account and we do not collect your name or personal details when you browse the site.',
          'General, non-personal browsing data such as browser type, pages visited and country may be collected to improve the site.',
        ],
      },
      {
        headingAr: 'ملفات تعريف الارتباط وخدمات الطرف الثالث',
        headingEn: 'Cookies and third-party services',
        paragraphsAr: [
          'قد يستخدم الموقع خدمات تحليل الزيارات والإعلانات (مثل خدمات Google و Microsoft)، وهذه الخدمات قد تضع ملفات تعريف ارتباط على جهازك وفق سياساتها الخاصة.',
          'يمكنك تعطيل ملفات تعريف الارتباط من إعدادات متصفحك في أي وقت.',
        ],
        paragraphsEn: [
          'The site may use analytics and advertising services (such as those from Google and Microsoft). These services may place cookies on your device under their own policies.',
          'You can turn cookies off in your browser settings at any time.',
        ],
      },
      {
        headingAr: 'روابط التسويق بالعمولة',
        headingEn: 'Affiliate links',
        paragraphsAr: [
          'عند الضغط على رابط منتج تنتقل إلى موقع المتجر (مثل أمازون)، وقد يستخدم المتجر ملفات تعريف ارتباط لتسجيل أن الزيارة جاءت من موقعنا. تخضع بياناتك هناك لسياسة خصوصية المتجر.',
        ],
        paragraphsEn: [
          'When you click a product link you go to the store’s website (such as Amazon), which may use cookies to record that the visit came from our site. Your data there is covered by the store’s privacy policy.',
        ],
      },
      {
        headingAr: 'تواصل معنا',
        headingEn: 'Contact us',
        paragraphsAr: [`لأي سؤال عن الخصوصية: ${contactAr(c)}`],
        paragraphsEn: [`For any privacy question: ${contactEn(c)}`],
      },
    ],
  }),

  terms: (c) => ({
    titleAr: 'شروط الاستخدام',
    titleEn: 'Terms of Use',
    descriptionAr: `شروط استخدام موقع ${c.nameAr}.`,
    descriptionEn: `Terms of use for ${c.nameEn}.`,
    introAr: `باستخدامك ${c.nameAr} فأنت توافق على الشروط التالية.`,
    introEn: `By using ${c.nameEn} you agree to the following terms.`,
    sections: [
      {
        headingAr: 'المحتوى للمعلومات العامة',
        headingEn: 'Content is general information',
        paragraphsAr: [
          'محتوى الموقع معلومات عامة تساعدك على الاختيار، وليس نصيحة مهنية. قرار الشراء مسؤوليتك.',
          'نحرص على دقة المعلومات، لكن المواصفات والأسعار والتوافر تتغيّر. تحقّق دائماً من صفحة المنتج في المتجر قبل الشراء.',
        ],
        paragraphsEn: [
          'The content on this site is general information to help you choose, not professional advice. The decision to buy is yours.',
          'We work to keep information accurate, but specifications, prices and availability change. Always check the product page in the store before you buy.',
        ],
      },
      {
        headingAr: 'المشتريات والمتاجر',
        headingEn: 'Purchases and stores',
        paragraphsAr: [
          'نحن لا نبيع المنتجات. عملية الشراء والشحن والاسترجاع والضمان تتم بينك وبين المتجر وفق شروطه.',
        ],
        paragraphsEn: [
          'We do not sell products. Purchase, shipping, returns and warranty are between you and the store, under its terms.',
        ],
      },
      {
        headingAr: 'حقوق النشر',
        headingEn: 'Copyright',
        paragraphsAr: ['نصوص الموقع ملك له. يمكنك مشاركة روابط المقالات، ولا يجوز نسخ المحتوى وإعادة نشره دون إذن.'],
        paragraphsEn: ['The text on this site belongs to it. You may share links to articles, but you may not copy and republish the content without permission.'],
      },
      {
        headingAr: 'تعديل الشروط',
        headingEn: 'Changes to these terms',
        paragraphsAr: [`قد نحدّث هذه الشروط من وقت لآخر، ويسري التحديث من تاريخ نشره في هذه الصفحة. ${contactAr(c)}`],
        paragraphsEn: [`We may update these terms from time to time. An update applies from the day it is published on this page. ${contactEn(c)}`],
      },
    ],
  }),

  disclosure: (c) => ({
    titleAr: 'إفصاح التسويق بالعمولة',
    titleEn: 'Affiliate Disclosure',
    descriptionAr: `كيف يحقق ${c.nameAr} دخله عبر روابط التسويق بالعمولة.`,
    descriptionEn: `How ${c.nameEn} earns money through affiliate links.`,
    introAr: `نؤمن بالوضوح مع القارئ، لذلك نشرح هنا كيف يحقق ${c.nameAr} دخله.`,
    introEn: `We believe in being clear with readers, so this page explains how ${c.nameEn} earns money.`,
    sections: [
      {
        headingAr: 'روابط العمولة',
        headingEn: 'Affiliate links',
        paragraphsAr: [
          'يحتوي الموقع على روابط تسويق بالعمولة لمتاجر إلكترونية. إذا اشتريت منتجاً عبر أحد هذه الروابط قد نحصل على عمولة من المتجر، دون أي تكلفة إضافية عليك.',
        ],
        paragraphsEn: [
          'This site contains affiliate links to online stores. If you buy a product through one of these links we may earn a commission from the store, at no extra cost to you.',
        ],
      },
      {
        headingAr: 'برنامج أمازون',
        headingEn: 'Amazon Associates',
        paragraphsAr: [`${c.nameAr} مشارك في برنامج أمازون للتسويق بالعمولة، ونحصل على عمولة من عمليات الشراء المؤهلة.`],
        paragraphsEn: [`${c.nameEn} is a participant in the Amazon Associates programme and earns from qualifying purchases.`],
      },
      {
        headingAr: 'استقلالية المحتوى',
        headingEn: 'Editorial independence',
        paragraphsAr: [
          'العمولة لا تحدّد ما نرشّحه. نختار المنتجات بناءً على المواصفات وآراء المشترين والقيمة مقابل السعر، ونذكر عيوب كل منتج.',
        ],
        paragraphsEn: [
          'Commission does not decide what we recommend. We choose products by their specifications, buyer feedback and value for money, and we list the downsides of each product.',
        ],
      },
    ],
  }),
}

export function defaultStaticPage(key: InfoPageKey, ctx: Ctx): SanityStaticPage {
  return { _id: `default-${key}`, key, ...PAGES[key](ctx) }
}
