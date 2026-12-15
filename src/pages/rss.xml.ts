// RSS feed of everything in "posts" headings (blog + poems), at /rss.xml.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getItems, getSections, itemUrl, sectionOf } from '../lib/content';

export async function GET(context: APIContext) {
  const postSections = new Set((await getSections()).filter((s) => s.data.layout === 'posts').map((s) => s.id));
  const items = (await getItems()).filter((i) => postSections.has(sectionOf(i)));
  return rss({
    title: 'Shilaj Baral - writing',
    description: 'Essays and poems by Shilaj Baral.',
    site: context.site!,
    items: items.map((i) => ({ title: i.data.title, pubDate: i.data.date, description: i.data.summary, link: itemUrl(i) })),
  });
}
