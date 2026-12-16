import { useClient, type DocumentActionComponent } from 'sanity'
import { createPreviewSecret } from '@sanity/preview-url-secret/create-secret'

/**
 * "Open preview" — opens the real article page (draft content) in a new tab.
 * A short-lived secret is created with the editor's own Studio login; the site's
 * /api/draft-mode/enable route checks it before turning draft mode on.
 */
export const openPreviewAction: DocumentActionComponent = (props) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- Sanity document actions are hook-based
  const client = useClient({ apiVersion: '2025-02-19' })
  const doc = (props.draft ?? props.published) as
    | { language?: string; slug?: { current?: string } }
    | null

  const slug = doc?.slug?.current
  const language = doc?.language

  return {
    label: 'Open preview',
    disabled: !slug || !language,
    title: !slug || !language ? 'Set the language and slug first' : undefined,
    onHandle: async () => {
      // Open the tab synchronously (popup blockers), then point it once the secret exists
      const tab = window.open('about:blank', '_blank')
      try {
        const { secret } = await createPreviewSecret(
          // Two copies of @sanity/client types can be installed side by side; the object is the same.
          client as unknown as Parameters<typeof createPreviewSecret>[0],
          'open-preview-action',
          `${window.location.origin}/studio`,
        )
        const url = new URL('/api/draft-mode/enable', window.location.origin)
        url.searchParams.set('sanity-preview-secret', secret)
        url.searchParams.set('sanity-preview-pathname', `/${language}/${slug}`)
        if (tab) tab.location.href = url.toString()
        else window.open(url.toString(), '_blank')
      } catch (err) {
        tab?.close()
        console.error('Could not open preview', err)
      }
      props.onComplete()
    },
  }
}
