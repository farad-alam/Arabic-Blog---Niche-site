import { postSchema } from './post'
import { categorySchema } from './category'
import { authorSchema } from './author'
import { siteSettingsSchema } from './siteSettings'
import { faqItemSchema } from './faqItem'
import { featuredPickSchema } from './featuredPick'
import { staticPageSchema } from './staticPage'
import { productComparisonTableSchema } from './blocks/productComparisonTable'
import { amazonProductCardSchema } from './blocks/amazonProductCard'
import { prosConsBlockSchema } from './blocks/prosConsBlock'
import { faqBlockSchema } from './blocks/faqBlock'
import { calloutBlockSchema } from './blocks/calloutBlock'
import { tableBlockSchema, tableRowSchema } from './blocks/tableBlock'
import { youtubeEmbedSchema } from './blocks/youtubeEmbed'

export const schemaTypes = [
  // Documents
  siteSettingsSchema,
  postSchema,
  authorSchema,
  categorySchema,
  faqItemSchema,
  featuredPickSchema,
  staticPageSchema,
  // Custom Portable Text block objects
  productComparisonTableSchema,
  amazonProductCardSchema,
  prosConsBlockSchema,
  faqBlockSchema,
  calloutBlockSchema,
  tableRowSchema,
  tableBlockSchema,
  youtubeEmbedSchema,
]
