/* ═══════════════════════════════════════════════════════════════════
   BLOG ENGINE
   Reads content/blog/*.md → structured posts + rendered HTML.
   Used by vite.config.js (dev server + virtual module) and
   scripts/build-blog.mjs (static page emission).
   ═══════════════════════════════════════════════════════════════════ */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import katex from 'katex';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
export const CONTENT_DIR = path.join(ROOT, 'content', 'blog');
export const SITE_URL = 'https://anishbhat.in';
export const SITE_AUTHOR = 'Anish Bhat';

/* ─────────────────────────── FRONT MATTER ─────────────────────────── */

function parseScalar(raw) {
  let v = String(raw).trim();
  if (!v) return '';
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    return v.slice(1, -1);
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v;
}

function parseInlineList(raw) {
  const inner = raw.trim().slice(1, -1).trim();
  if (!inner) return [];
  return inner
    .split(',')
    .map((s) => parseScalar(s))
    .filter((s) => s !== '');
}

/**
 * Minimal, dependency-free YAML front matter parser.
 * Supports: `key: value`, `key: [a, b]`, and block lists (`key:` then `- item`).
 */
export function parseFrontMatter(source) {
  const text = source.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(text);
  if (!match) return { data: {}, body: text.trim() };

  const data = {};
  const lines = match[1].split('\n');
  let currentListKey = null;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith('#')) continue;

    const listItem = /^\s*-\s+(.*)$/.exec(line);
    if (listItem && currentListKey) {
      data[currentListKey].push(parseScalar(listItem[1]));
      continue;
    }

    const kv = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;

    const key = kv[1];
    const value = kv[2].trim();

    if (value === '') {
      currentListKey = key;
      data[key] = [];
    } else if (value.startsWith('[') && value.endsWith(']')) {
      currentListKey = null;
      data[key] = parseInlineList(value);
    } else {
      currentListKey = null;
      data[key] = parseScalar(value);
    }
  }

  return { data, body: text.slice(match[0].length).trim() };
}

/* ─────────────────────────── HELPERS ─────────────────────────── */

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Turn already-escaped HTML text back into plain text (for the TOC, titles, etc). */
export function unescapeHtml(str = '') {
  return String(str)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

export function slugify(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function readingTime(body) {
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~\[\]()!-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}`.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function toISO(iso) {
  if (!iso) return new Date().toISOString();
  const d = new Date(`${iso}`.length === 10 ? `${iso}T09:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

function youtubeId(url) {
  const m =
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(
      url || ''
    );
  return m ? m[1] : null;
}

/* ─────────────────────────── MARKDOWN → HTML ─────────────────────────── */

/** Inline + block math, rendered with KaTeX at build time. */
const mathExtension = {
  extensions: [
    {
      name: 'blockMath',
      level: 'block',
      start(src) {
        return src.indexOf('$$');
      },
      tokenizer(src) {
        const rule = /^\$\$([\s\S]+?)\$\$(?:\n+|$)/;
        const match = rule.exec(src);
        if (match) {
          return { type: 'blockMath', raw: match[0], text: match[1].trim() };
        }
      },
      renderer(token) {
        try {
          return `<div class="math-block">${katex.renderToString(token.text, {
            displayMode: true,
            throwOnError: false,
            output: 'html',
          })}</div>`;
        } catch {
          return `<pre class="math-error">${escapeHtml(token.text)}</pre>`;
        }
      },
    },
    {
      name: 'inlineMath',
      level: 'inline',
      start(src) {
        return src.indexOf('$');
      },
      tokenizer(src) {
        const rule = /^\$([^\n$]+?)\$/;
        const match = rule.exec(src);
        if (match) {
          return { type: 'inlineMath', raw: match[0], text: match[1].trim() };
        }
      },
      renderer(token) {
        try {
          return katex.renderToString(token.text, {
            displayMode: false,
            throwOnError: false,
            output: 'html',
          });
        } catch {
          return `<code>${escapeHtml(token.text)}</code>`;
        }
      },
    },
  ],
};

/**
 * Build a fresh Marked instance per post so heading-id state never leaks.
 * Returns { html, toc }.
 */
function renderMarkdown(body) {
  const toc = [];
  const usedIds = new Map();

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use(mathExtension);

  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        // marked already HTML-escaped this; the TOC re-escapes, so decode here.
        const plain = unescapeHtml(text.replace(/<[^>]+>/g, ''));
        let id = slugify(plain) || `section-${toc.length + 1}`;
        if (usedIds.has(id)) {
          const n = usedIds.get(id) + 1;
          usedIds.set(id, n);
          id = `${id}-${n}`;
        } else {
          usedIds.set(id, 1);
        }
        if (depth === 2 || depth === 3) toc.push({ id, text: plain, depth });
        return `<h${depth} id="${id}" class="post-h post-h--${depth}"><a class="post-h__anchor" href="#${id}" aria-label="Link to this section">#</a>${text}</h${depth}>\n`;
      },

      code({ text, lang }) {
        const language = (lang || '').split(/\s+/)[0];
        let highlighted;
        if (language && hljs.getLanguage(language)) {
          highlighted = hljs.highlight(text, { language }).value;
        } else {
          highlighted = escapeHtml(text);
        }
        const label = language ? escapeHtml(language) : 'code';
        return `<figure class="code-block" data-lang="${label}">
  <figcaption class="code-block__bar"><span class="code-block__lang">${label}</span><button type="button" class="code-block__copy" data-copy>Copy</button></figcaption>
  <pre><code class="hljs language-${label}">${highlighted}</code></pre>
</figure>\n`;
      },

      image({ href, title, text }) {
        const caption = title || text || '';
        return `<figure class="post-figure">
  <img src="${escapeHtml(href)}" alt="${escapeHtml(text || caption)}" loading="lazy" decoding="async" />
  ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ''}
</figure>`;
      },

      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const id = youtubeId(href);
        // A link whose visible text is `youtube` (or the bare URL) becomes an embed.
        if (id && /^(youtube|video|embed|https?:\/\/)/i.test(text.trim())) {
          return `<div class="post-embed"><iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(
            id
          )}" title="${escapeHtml(title || 'YouTube video')}" loading="lazy" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;
        }
        const external = /^https?:\/\//i.test(href || '');
        const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHtml(href)}"${
          title ? ` title="${escapeHtml(title)}"` : ''
        }${attrs}>${text}</a>`;
      },

      blockquote({ tokens }) {
        return `<blockquote class="post-quote">${this.parser.parse(tokens)}</blockquote>\n`;
      },

      table(token) {
        let header = '';
        for (const cell of token.header) {
          header += `<th${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</th>`;
        }
        let body = '';
        for (const row of token.rows) {
          let cells = '';
          for (const cell of row) {
            cells += `<td${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</td>`;
          }
          body += `<tr>${cells}</tr>`;
        }
        return `<div class="post-table-wrap"><table class="post-table"><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>\n`;
      },
    },
  });

  // A bare YouTube URL on its own line becomes an embed.
  const prepared = body.replace(
    /^[ \t]*(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)[^\s]+)[ \t]*$/gm,
    (full, url) => {
      const id = youtubeId(url);
      return id ? `<div class="post-embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="YouTube video" loading="lazy" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>` : full;
    }
  );

  return { html: marked.parse(prepared), toc };
}

/* ─────────────────────────── POSTS ─────────────────────────── */

function excerptFrom(body, limit = 180) {
  const plain = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+.*$/gm, ' ')
    .replace(/[*_`>#|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= limit) return plain;
  return `${plain.slice(0, limit).replace(/\s+\S*$/, '')}…`;
}

function toArray(v) {
  if (Array.isArray(v)) return v.filter(Boolean);
  if (typeof v === 'string' && v.trim()) {
    return v.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

/** Parse one markdown file into a full post object. */
export function readPost(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, body } = parseFrontMatter(raw);
  const fileSlug = path.basename(filePath).replace(/\.mdx?$/i, '');
  const slug = slugify(data.slug || fileSlug.replace(/^\d{4}-\d{2}-\d{2}-/, ''));
  const { html, toc } = renderMarkdown(body);
  const tags = toArray(data.tags);

  return {
    slug,
    file: path.basename(filePath),
    title: data.title || fileSlug,
    date: data.date || '',
    dateISO: toISO(data.date),
    dateLabel: formatDate(data.date),
    updated: data.updated || '',
    updatedISO: data.updated ? toISO(data.updated) : '',
    updatedLabel: data.updated ? formatDate(data.updated) : '',
    tags,
    category: data.category || tags[0] || 'Notes',
    summary: data.summary || data.excerpt || excerptFrom(body),
    cover: data.cover || '',
    coverAlt: data.coverAlt || data.title || '',
    draft: data.draft === true || data.draft === 'true',
    featured: data.featured === true || data.featured === 'true',
    author: data.author || SITE_AUTHOR,
    readingTime: Number(data.readingTime) || readingTime(body),
    url: `/blog/${slug}/`,
    canonical: `${SITE_URL}/blog/${slug}/`,
    toc,
    html,
  };
}

/** All published posts, newest first. Drafts are excluded from builds. */
export function getPosts({ includeDrafts = false } = {}) {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  const files = fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => /\.mdx?$/i.test(f) && !f.startsWith('_'));

  const posts = files.map((f) => readPost(path.join(CONTENT_DIR, f)));
  const seen = new Set();
  for (const p of posts) {
    if (seen.has(p.slug)) {
      throw new Error(
        `[blog] Duplicate slug "${p.slug}" (${p.file}). Rename the file or set a unique \`slug:\` in its front matter.`
      );
    }
    seen.add(p.slug);
    if (!p.date) {
      console.warn(`[blog] ${p.file} has no \`date:\` — it will sort last.`);
    }
  }

  return posts
    .filter((p) => includeDrafts || !p.draft)
    .sort((a, b) => new Date(b.dateISO) - new Date(a.dateISO));
}

/** Lightweight metadata for the client-side blog index (no rendered HTML). */
export function getPostsIndex(opts) {
  return getPosts(opts).map(
    ({ html, toc, ...meta }) => meta // eslint-disable-line no-unused-vars
  );
}

/** Previous / next (chronological neighbours) for a given slug. */
export function getNeighbours(posts, slug) {
  const i = posts.findIndex((p) => p.slug === slug);
  return {
    newer: i > 0 ? posts[i - 1] : null,
    older: i >= 0 && i < posts.length - 1 ? posts[i + 1] : null,
  };
}
