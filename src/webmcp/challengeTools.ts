import { challenges } from '@/practice/challenges'
import { site } from '@/seo/useSeo'
import type { WebMcpTool } from './adapter'

export const challengeTools: WebMcpTool[] = [
  {
    name: 'list_challenges',
    title: 'List practice challenges',
    description:
      'Lists the test automation practice challenges on this site, with their level, task and page URL. Optionally limited to one category. Solutions are not included.',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Only return challenges from this category.',
          enum: site.categories.map(c => c.id),
        },
      },
      additionalProperties: false,
    },
    readOnly: true,
    execute: ({ category }) => ({
      ok: true,
      challenges: challenges
        .filter(c => !category || c.category === category)
        .map(({ id, category, title, level, minutes, task }) => ({
          id,
          category,
          title,
          level,
          minutes,
          task,
          url: `${site.siteUrl}${site.categories.find(c => c.id === category)?.slug}/`,
        })),
    }),
  },
]
