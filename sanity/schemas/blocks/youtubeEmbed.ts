/** YouTube video. Rendered as a lite embed (thumbnail first, iframe on click). */
export const youtubeEmbedSchema = {
  name: 'youtubeEmbed',
  title: '▶️ YouTube Video',
  type: 'object',
  fields: [
    {
      name: 'url',
      title: 'YouTube URL',
      type: 'url',
      validation: (rule: any) =>
        rule.required().error('YouTube Video: the URL is required.'),
    },
    {
      name: 'title',
      title: 'Title (caption)',
      type: 'string',
      description: 'Shown under the video and used as its accessible name.',
    },
  ],
  preview: {
    select: { title: 'title', url: 'url' },
    prepare({ title, url }: { title?: string; url?: string }) {
      return { title: `▶️ ${title || 'YouTube Video'}`, subtitle: url }
    },
  },
}
