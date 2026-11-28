/* ═══════════════════════════════════════════════════════════════════
   STATIC BLOG BUILD  —  runs after `vite build`
   Emits dist/blog/<slug>/index.html for every markdown post, plus
   sitemap.xml and rss.xml. Nothing here needs touching to publish:
   drop a .md file in content/blog/ and push.
   ═══════════════════════════════════════════════════════════════════ */

import fs from 'node:fs';
import path from 'node:path';
import { getPosts, getNeighbours, escapeHtml, SITE_URL, SITE_AUTHOR, ROOT } from '../lib/blog.mjs';
import { renderPostPage } from '../lib/render-post.mjs';

const DIST = path.join(ROOT, 'dist');
const SHELL = path.join(DIST, 'post.html');

function fail(msg) {
  console.error(`\n[blog] ${msg}\n`);
  process.exit(1);
}

if (!fs.existsSync(SHELL)) {
  fail('dist/post.html is missing — did `vite build` run first?');
}

const shell = fs.readFileSync(SHELL, 'utf8');
const posts = getPosts();

/* ─── post pages ─── */
for (const post of posts) {
  const dir = path.join(DIST, 'blog', post.slug);
  fs.mkdirSync(dir, { recursive: true });
  const html = renderPostPage(shell, post, getNeighbours(posts, post.slug));
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
  console.log(`[blog] /blog/${post.slug}/`);
}

// The shell itself is never served.
fs.rmSync(SHELL, { force: true });

/* ─── sitemap ─── */
const today = new Date().toISOString().slice(0, 10);
const urls = [
  { loc: `${SITE_URL}/`, lastmod: today, priority: '1.0', changefreq: 'monthly' },
  { loc: `${SITE_URL}/blog.html`, lastmod: today, priority: '0.9', changefreq: 'weekly' },
  ...posts.map((p) => ({
    loc: p.canonical,
    lastmod: (p.updatedISO || p.dateISO).slice(0, 10),
    priority: '0.8',
    changefreq: 'monthly',
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap, 'utf8');

/* ─── RSS ─── */
const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Anish Bhat — Blog</title>
    <link>${SITE_URL}/blog.html</link>
    <description>Case studies, experiments and architecture notes on AI systems, by ${SITE_AUTHOR}.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${posts
  .map(
    (p) => `    <item>
      <title>${escapeHtml(p.title)}</title>
      <link>${p.canonical}</link>
      <guid isPermaLink="true">${p.canonical}</guid>
      <pubDate>${new Date(p.dateISO).toUTCString()}</pubDate>
      <description>${escapeHtml(p.summary)}</description>
${p.tags.map((t) => `      <category>${escapeHtml(t)}</category>`).join('\n')}
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(DIST, 'rss.xml'), rss, 'utf8');

console.log(
  `[blog] ${posts.length} post${posts.length === 1 ? '' : 's'} built · sitemap.xml · rss.xml`
);
