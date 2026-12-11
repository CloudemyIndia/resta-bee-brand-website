import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import template from '../content/discovery/llms.txt?raw';

const nextSection = '## Company and policies';
const oneLine = (value: string) => value.replace(/\s+/g, ' ').trim();

export const GET: APIRoute = async () => {
  const articles = await getCollection('blog');
  const entries = articles
    .sort((a, b) => b.data.publishDate.localeCompare(a.data.publishDate) || a.data.slug.localeCompare(b.data.slug))
    .map(({ data: { slug, title, excerpt } }) => {
      const label = oneLine(title).replace(/[\\[\]]/g, '\\$&');
      return `- [${label}](https://restabee.com/blog/${encodeURIComponent(slug)}/): ${oneLine(excerpt)}`;
    })
    .join('\n');
  if (!template.includes(nextSection)) throw new Error('Missing company section in the llms.txt template.');
  const output = template.replace(nextSection, () => `${entries}\n\n${nextSection}`);
  return new Response(output, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
