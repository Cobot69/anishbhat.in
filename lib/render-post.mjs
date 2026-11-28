/* ═══════════════════════════════════════════════════════════════════
   POST PAGE RENDERER
   Injects a rendered post into the post.html shell.
   Shared by the dev server middleware and the static build script,
   so dev and production always produce the same markup.
   ═══════════════════════════════════════════════════════════════════ */

import { escapeHtml, SITE_URL, SITE_AUTHOR } from './blog.mjs';

const HEAD_MARKER = '<!--@HEAD-->';
const ARTICLE_MARKER = '<!--@ARTICLE-->';
const TITLE_RE = /<title>[\s\S]*?<\/title>/;

function absolute(url) {
  if (!url) return `${SITE_URL}/og.png`;
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

function tagPills(tags) {
  if (!tags.length) return '';
  return `<ul class="post-tags">${tags
    .map(
      (t) =>
        `<li><a class="tag-pill" href="/blog.html?tag=${encodeURIComponent(
          t
        )}">${escapeHtml(t)}</a></li>`
    )
    .join('')}</ul>`;
}

function tocMarkup(toc) {
  if (toc.length < 2) return '';
  return `<nav class="post-toc" aria-label="Table of contents">
    <p class="post-toc__label">On this page</p>
    <ol class="post-toc__list">
      ${toc
        .map(
          (h) =>
            `<li class="post-toc__item post-toc__item--${h.depth}"><a href="#${h.id}">${escapeHtml(
              h.text
            )}</a></li>`
        )
        .join('\n      ')}
    </ol>
  </nav>`;
}

function neighbourCard(post, direction) {
  if (!post) return '<span></span>';
  const label = direction === 'older' ? 'Older post' : 'Newer post';
  return `<a class="post-nav__card post-nav__card--${direction}" href="${post.url}">
    <span class="post-nav__label">${label}</span>
    <span class="post-nav__title">${escapeHtml(post.title)}</span>
  </a>`;
}

function jsonLd(post) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    image: [absolute(post.cover)],
    datePublished: post.dateISO,
    dateModified: post.updatedISO || post.dateISO,
    author: {
      '@type': 'Person',
      name: post.author || SITE_AUTHOR,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Person',
      name: SITE_AUTHOR,
      url: SITE_URL,
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': post.canonical },
    keywords: post.tags.join(', '),
    wordCount: post.readingTime * 200,
  });
}

function breadcrumbLd(post) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog.html` },
      { '@type': 'ListItem', position: 3, name: post.title, item: post.canonical },
    ],
  });
}

export function renderPostHead(post) {
  const desc = escapeHtml(post.summary);
  const title = escapeHtml(post.title);
  const cover = absolute(post.cover);
  return `
  <meta name="description" content="${desc}" />
  <meta name="author" content="${escapeHtml(post.author)}" />
  ${post.tags.length ? `<meta name="keywords" content="${escapeHtml(post.tags.join(', '))}" />` : ''}
  <link rel="canonical" href="${post.canonical}" />

  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Anish Bhat" />
  <meta property="og:url" content="${post.canonical}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="${cover}" />
  <meta property="og:image:alt" content="${escapeHtml(post.coverAlt || post.title)}" />
  <meta property="article:published_time" content="${post.dateISO}" />
  ${post.updatedISO ? `<meta property="article:modified_time" content="${post.updatedISO}" />` : ''}
  ${post.tags.map((t) => `<meta property="article:tag" content="${escapeHtml(t)}" />`).join('\n  ')}

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${desc}" />
  <meta name="twitter:image" content="${cover}" />
  <meta name="twitter:image:alt" content="${escapeHtml(post.coverAlt || post.title)}" />

  <script type="application/ld+json">${jsonLd(post)}</script>
  <script type="application/ld+json">${breadcrumbLd(post)}</script>`;
}

export function renderPostArticle(post, neighbours = {}) {
  const { newer = null, older = null } = neighbours;
  return `
<article class="post" itemscope itemtype="https://schema.org/BlogPosting">
  <header class="post__header">
    <nav class="post__crumbs" aria-label="Breadcrumb">
      <a href="/">Home</a><span aria-hidden="true">/</span><a href="/blog.html">Blog</a>
    </nav>
    <p class="post__kicker">${escapeHtml(post.category)}</p>
    <h1 class="post__title" itemprop="headline">${escapeHtml(post.title)}</h1>
    <p class="post__summary">${escapeHtml(post.summary)}</p>
    <div class="post__meta">
      <time datetime="${post.dateISO}" itemprop="datePublished">${escapeHtml(post.dateLabel)}</time>
      <span class="post__dot" aria-hidden="true"></span>
      <span>${post.readingTime} min read</span>
      ${
        post.updatedLabel
          ? `<span class="post__dot" aria-hidden="true"></span><span>Updated ${escapeHtml(post.updatedLabel)}</span>`
          : ''
      }
    </div>
    ${tagPills(post.tags)}
  </header>

  ${
    post.cover
      ? `<figure class="post__cover"><img src="${escapeHtml(post.cover)}" alt="${escapeHtml(
          post.coverAlt
        )}" fetchpriority="high" decoding="async" /></figure>`
      : ''
  }

  <div class="post__layout">
    <aside class="post__aside">${tocMarkup(post.toc)}
      <div class="post__share">
        <p class="post-toc__label">Share</p>
        <div class="post__share-row">
          <a class="icon-btn" href="https://twitter.com/intent/tweet?url=${encodeURIComponent(
            post.canonical
          )}&text=${encodeURIComponent(post.title)}" target="_blank" rel="noopener noreferrer" aria-label="Share on X">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          </a>
          <a class="icon-btn" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
            post.canonical
          )}" target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
          </a>
          <button class="icon-btn" type="button" data-copy-link data-url="${post.canonical}" aria-label="Copy link">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          </button>
        </div>
      </div>
    </aside>

    <div class="post__body prose" itemprop="articleBody">
${post.html}
    </div>
  </div>

  <footer class="post__footer">
    <div class="post__signoff">
      <p class="post__signoff-name">Written by ${escapeHtml(post.author)}</p>
      <p class="post__signoff-note">AI engineer. I write about the systems I build, the ones that broke, and what the fix taught me.</p>
      <div class="post__signoff-links">
        <a href="/blog.html" class="btn btn--ghost btn--sm">All posts <span class="btn__arrow" aria-hidden="true">→</span></a>
        <a href="/#contact" class="btn btn--solid btn--sm">Get in touch <span class="btn__arrow" aria-hidden="true">→</span></a>
      </div>
    </div>
    <nav class="post-nav" aria-label="More posts">
      ${neighbourCard(older, 'older')}
      ${neighbourCard(newer, 'newer')}
    </nav>
  </footer>
</article>`;
}

/** Inject a post into the built (or dev-transformed) post.html shell. */
export function renderPostPage(shell, post, neighbours) {
  let html = shell;
  html = html.replace(
    TITLE_RE,
    `<title>${escapeHtml(post.title)} — Anish Bhat</title>`
  );
  html = html.replace(HEAD_MARKER, renderPostHead(post));
  html = html.replace(ARTICLE_MARKER, renderPostArticle(post, neighbours));
  return html;
}
