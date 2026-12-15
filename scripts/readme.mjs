// Writes README.md: the home page of the site, as GitHub shows it.
// It reads the same Markdown as src/pages/index.astro and picks the same items,
// so the repository front page and shilaj.com.np say the same thing.
// Runs before every commit (.githooks/pre-commit); run it by hand with `npm run readme`.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const content = join(root, 'content');
const site = 'https://shilaj.com.np';

/** Splits a Markdown file into its frontmatter (an object) and its body. */
function read(file) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  return m ? { data: parse(m[1]) ?? {}, body: m[2] } : { data: {}, body: text };
}

// Same rules as src/content.config.ts: "My Poem.md" -> "my-poem"; dates 2026, 2026-06 or 2026-06-01, in UTC.
const slug = (name) => name.replace(/\.md$/, '').trim().toLowerCase().replace(/\s+/g, '-');
const toDate = (v) => {
  if (v == null) return undefined;
  const s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
  return new Date(s.length === 4 ? `${s}-01-01` : s);
};
// Same as formatDate in src/lib/content.ts.
const formatDate = (date, style = 'day') =>
  date.toLocaleDateString('en-GB', { timeZone: 'UTC', year: 'numeric', month: 'short', ...(style === 'day' ? { day: 'numeric' } : {}) });

// Headings (content/<folder>/_index.md) in menu order, as getSections() returns them.
const folders = readdirSync(content, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(content, d.name, '_index.md')));
const sections = folders
  .map((d) => {
    const { data } = read(join(content, d.name, '_index.md'));
    return { id: slug(d.name), dir: d.name, title: data.title, order: data.order ?? 99, layout: data.layout ?? 'posts', draft: data.draft ?? false };
  })
  .filter((s) => !s.draft)
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

// Every item (content/<folder>/<item>.md), newest first, undated last, as getItems() returns them.
const items = folders
  .flatMap((d) =>
    readdirSync(join(content, d.name))
      .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
      .map((f) => {
        const { data } = read(join(content, d.name, f));
        return { ...data, section: slug(d.name), dir: d.name, url: `${site}/${slug(d.name)}/${slug(f)}/`, date: toDate(data.date) };
      }),
  )
  .filter((i) => !i.draft);
const time = (i) => i.date?.getTime() ?? -Infinity;
items.sort((a, b) => time(b) - time(a) || a.title.localeCompare(b.title));

// The picks of the home page (src/pages/index.astro).
const pageSections = new Set(sections.filter((s) => s.layout === 'posts' || s.layout === 'cards').map((s) => s.id));
const featured = items.filter((i) => i.featured && pageSections.has(i.section));
const pubSection = sections.find((s) => s.layout === 'list');
const publications = pubSection ? items.filter((i) => i.section === pubSection.id).slice(0, 3) : [];
const postSections = new Set(sections.filter((s) => s.layout === 'posts').map((s) => s.id));
const writing = items.filter((i) => postSections.has(i.section)).slice(0, 4);
const titles = Object.fromEntries(sections.map((s) => [s.id, s.title]));

const about = read(join(content, 'about.md'));
const me = about.data;
const myName = me.name ?? 'Shilaj Baral';

// Links in content/ point at the site (/cv/) or sit next to the file (./media/x.jpg); GitHub needs them from the repository root.
const fromContent = (path, dir = content) => relative(root, join(dir, path)).split('\\').join('/');
const fixLinks = (md, dir) =>
  md.replace(/\]\((\/[^)\s]*)\)/g, `](${site}$1)`).replace(/\]\((\.\.?\/[^)\s]*)\)/g, (_, p) => `](${fromContent(p, dir)})`);
const linkNames = { email: 'Email', scholar: 'Google Scholar', orcid: 'ORCID', github: 'GitHub', linkedin: 'LinkedIn', x: 'X' };
const absolute = (url) => (url.startsWith('/') ? site + url : url);
const esc = (s) => String(s).replace(/"/g, '&quot;');

const out = [];
out.push('<!-- Made by scripts/readme.mjs from the Markdown in content/. Edit content/about.md and the other content files instead; this file is rewritten on every commit. -->', '');
if (me.photo) out.push(`<img src="${fromContent(me.photo)}" alt="${esc(myName)}" width="160" align="right">`, '');
out.push(`# ${myName}`, '');
if (me.role) out.push(`**${me.role}**`, '');
if (me.status) out.push(`🟢 ${me.status}`, '');
out.push(`### ${me.headline}`, '');
if (me.summary) out.push(me.summary, '');
out.push(fixLinks(about.body.trim(), content), '');

const links = [`[Website](${site})`];
if (me.cv) links.push(`[CV](${absolute(me.cv)})`);
if (pubSection) links.push(`[${pubSection.title}](${site}/${pubSection.id}/)`);
for (const [name, url] of Object.entries(me.links ?? {})) links.push(`[${linkNames[name] ?? name}](${url})`);
out.push(links.join(' · '), '');

for (const item of featured) {
  out.push('## Research highlight', '');
  out.push(`**[${item.title}](${item.url})**`, '');
  if (item.summary) out.push(item.summary, '');
  if (item.cover) out.push(`<a href="${item.url}"><img src="${fromContent(item.cover, join(content, item.dir))}" alt="${esc(item.title)}" width="720"></a>`, '');
}

if (publications.length) {
  out.push(`## Recent ${pubSection.title.toLowerCase()}`, '');
  publications.forEach((p, n) => {
    const title = p.link ? `[${p.title}](${absolute(p.link)})` : p.title;
    const lines = [`${n + 1}. **${title}**`];
    if (p.authors) lines.push(`   ${p.authors.split(myName).join(`**${myName}**`)}`);
    const venue = [p.venue && `*${p.venue}*`, p.date && formatDate(p.date, 'month')].filter(Boolean).join(' · ');
    if (venue) lines.push(`   ${venue}`);
    const extra = [p.preprint && `[Preprint](${p.preprint})`, p.code && `[Code](${p.code})`].filter(Boolean);
    if (extra.length) lines.push(`   ${extra.join(' · ')}`);
    out.push(lines.join('  \n'), '');
  });
  out.push(`[All ${pubSection.title.toLowerCase()} →](${site}/${pubSection.id}/)`, '');
}

if (writing.length) {
  out.push('## Latest writing', '');
  for (const w of writing) {
    const date = w.date ? `${formatDate(w.date)} · ` : '';
    const summary = w.summary ? ` - ${w.summary}` : '';
    out.push(`- ${date}[${w.title}](${w.url}) (${titles[w.section]})${summary}`);
  }
  out.push('', [...postSections].map((id) => `[${titles[id]} →](${site}/${id}/)`).join(' · '), '');
}

const logoDir = join(content, 'media', 'collaborators');
const logos = existsSync(logoDir) ? readdirSync(logoDir).filter((f) => /\.(png|jpe?g|webp|svg)$/i.test(f)).sort() : [];
if (logos.length) {
  out.push('## Collaborating institutions', '');
  const name = (f) => f.replace(/\.\w+$/, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  out.push(logos.map((f) => `<img src="${fromContent(f, logoDir)}" alt="${esc(name(f))}" height="64">`).join('&nbsp;&nbsp;'), '');
}

out.push('---', '');
out.push(`This repository is the source of [${site.replace('https://', '')}](${site}).`);
out.push('Every page is a Markdown file in [`content/`](content/): add or edit one, push, and the site rebuilds itself.', '');

writeFileSync(join(root, 'README.md'), out.join('\n'));
