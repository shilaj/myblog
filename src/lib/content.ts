// Small helpers that read the Markdown in content/ and hand it to the pages.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Section = CollectionEntry<'sections'>;
export type Item = CollectionEntry<'items'>;

/** "poems/beauty" -> "poems" */
export const sectionOf = (item: Item) => item.id.split('/')[0];
/** "poems/beauty" -> "beauty" */
export const slugOf = (item: Item) => item.id.split('/').slice(1).join('/');
export const itemUrl = (item: Item) => `/${sectionOf(item)}/${slugOf(item)}/`;

/** Layouts whose items get a page of their own. */
export const hasOwnPage = (section: Section) =>
  section.data.layout === 'posts' || section.data.layout === 'cards';

/** All headings, in menu order. */
export async function getSections(): Promise<Section[]> {
  const sections = await getCollection('sections', (s) => !s.data.draft);
  return sections.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/** Items of one heading (or of all headings), newest first; undated items go last. */
export async function getItems(section?: string): Promise<Item[]> {
  const items = await getCollection(
    'items',
    (i) => !i.data.draft && (!section || sectionOf(i) === section),
  );
  const time = (i: Item) => i.data.date?.getTime() ?? -Infinity;
  return items.sort((a, b) => time(b) - time(a) || a.data.title.localeCompare(b.data.title));
}

export function formatDate(date: Date, style: 'day' | 'month' = 'day') {
  return date.toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    ...(style === 'day' ? { day: 'numeric' } : {}),
  });
}

/** Rough reading time for posts. */
export function readingTime(body = '') {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
