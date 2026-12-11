import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import template from '../content/discovery/sitemap.xml?raw';

export const GET: APIRoute = async () => {
  const articles = await getCollection('blog');
  const entries = articles
    .map(({ data: { slug } }) => `  <url><loc>https://restabee.com/blog/${encodeURIComponent(slug)}/</loc></url>`)
    .sort()
    .join('\n');
  return new Response(template.replace('</urlset>', () => `${entries}\n</urlset>`), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
