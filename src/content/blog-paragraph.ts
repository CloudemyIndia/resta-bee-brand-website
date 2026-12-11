import { z } from 'astro/zod';
import { astroRichBlockPrefix, readAstroRichBlock } from './blog-rich-block';

const prefix = '[layer-inline-v1]';
const runsSchema = z.array(z.object({
  text: z.string(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  code: z.boolean().optional(),
  strike: z.boolean().optional(),
  href: z.string().optional(),
}));

export function readBlogParagraph(source: string) {
  if (!source.startsWith(prefix)) return;
  try {
    const runs = runsSchema.safeParse(JSON.parse(source.slice(prefix.length)));
    if (runs.success) return runs.data;
  } catch {
    // The schema reports malformed inline content.
  }
}

export const blogParagraph = z.string().refine(
  (source) => {
    if (source.startsWith(astroRichBlockPrefix)) return readAstroRichBlock(source) !== undefined;
    return !source.startsWith(prefix) || readBlogParagraph(source) !== undefined;
  },
  'Invalid Layer blog content',
);

export function safeBlogLink(href?: string) {
  if (!href || /[\u0000-\u0020\u007f\\]/.test(href) || href.startsWith('//')) return;
  const scheme = /^[a-z][a-z\d+.-]*:/i.exec(href)?.[0].toLowerCase();
  if (!scheme || scheme === 'mailto:' || scheme === 'tel:') return href;
  if (!/^https?:\/\//i.test(href)) return;
  const url = URL.parse(href);
  if (url && !url.username && !url.password) return href;
}
