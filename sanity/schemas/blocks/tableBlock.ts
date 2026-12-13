/**
 * Plain data table (info articles, spec sheets, schedules...).
 * Not for products — use productComparisonTable for that.
 * Rendered as a real <table> with <caption>/<thead>, so Google can show it
 * as a featured snippet.
 */
export const tableRowSchema = {
  name: 'tableRow',
  title: 'Table Row',
  type: 'object',
  fields: [
    {
      name: 'cells',
      title: 'Cells',
      type: 'array',
      of: [{ type: 'string' }],
    },
  ],
  preview: {
    select: { cells: 'cells' },
    prepare({ cells }: { cells?: string[] }) {
      return { title: (cells ?? []).join(' | ') || 'Empty row' }
    },
  },
}

export const tableBlockSchema = {
  name: 'tableBlock',
  title: '📊 Table',
  type: 'object',
  fields: [
    {
      name: 'caption',
      title: 'Caption',
      type: 'string',
      description: 'Short title of the table (also read by screen readers and Google).',
    },
    {
      name: 'firstRowHeader',
      title: 'First row is a header',
      type: 'boolean',
      initialValue: true,
    },
    {
      name: 'rows',
      title: 'Rows',
      type: 'array',
      of: [{ type: 'tableRow' }],
      validation: (rule: any) => rule.min(1).error('Table: add at least one row.'),
    },
  ],
  preview: {
    select: { caption: 'caption', rows: 'rows' },
    prepare({ caption, rows }: { caption?: string; rows?: unknown[] }) {
      return { title: `📊 ${caption || 'Table'}`, subtitle: `${rows?.length ?? 0} rows` }
    },
  },
}
