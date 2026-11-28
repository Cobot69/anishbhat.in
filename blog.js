/* ═══════════════════════════════════════════════════════════════════
   BLOG INDEX — list, tag filter, search
   Post metadata is baked in at build time from content/blog/*.md.
   ═══════════════════════════════════════════════════════════════════ */

import { inject } from '@vercel/analytics';
import posts from 'virtual:blog-posts';
import { initSite } from './site.js';
import { initMotion, revealWithin } from './motion-fx.js';

inject();

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const list = document.getElementById('posts');
const filtersEl = document.getElementById('filters');
const searchEl = document.getElementById('post-search');
const countEl = document.getElementById('post-count');

/** Most-used tags first, capped — the long tail is reachable through search. */
const MAX_TAGS = 10;
const tagCounts = posts.reduce((acc, p) => {
  p.tags.forEach((t) => acc.set(t, (acc.get(t) || 0) + 1));
  return acc;
}, new Map());

const allTags = [...tagCounts.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  .slice(0, MAX_TAGS)
  .map(([t]) => t)
  .sort((a, b) => a.localeCompare(b));

let activeTag = new URLSearchParams(location.search).get('tag') || '';
// A tag linked from a post may sit outside the top-N chips — still honour it.
if (activeTag && !tagCounts.has(activeTag)) activeTag = '';
let query = '';

function renderFilters() {
  if (!filtersEl) return;
  const visible = allTags.includes(activeTag) || !activeTag
    ? allTags
    : [activeTag, ...allTags];
  filtersEl.innerHTML = [
    { label: 'All', value: '' },
    ...visible.map((t) => ({ label: t, value: t })),
  ]
    .map(
      (t) =>
        `<button class="tag-pill" type="button" data-tag="${esc(t.value)}" aria-pressed="${
          t.value === activeTag
        }">${esc(t.label)}</button>`
    )
    .join('');
}

function matches(p) {
  if (activeTag && !p.tags.includes(activeTag)) return false;
  if (!query) return true;
  const hay = `${p.title} ${p.summary} ${p.category} ${p.tags.join(' ')}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term));
}

function card(p, i) {
  const cover = p.cover
    ? `<span class="post-card__media"><img src="${esc(p.cover)}" alt="${esc(
        p.coverAlt || p.title
      )}" loading="lazy" decoding="async" /></span>`
    : '';
  return `
  <a class="post-card${p.cover ? '' : ' post-card--nocover'}" href="${p.url}" data-reveal style="--reveal-delay:${Math.min(
    i * 0.05,
    0.3
  )}s">
    ${cover}
    <span>
      <span class="post-card__meta">
        <span class="post-card__cat">${esc(p.category)}</span>
        <span class="post__dot" aria-hidden="true"></span>
        <time datetime="${p.dateISO}">${esc(p.dateLabel)}</time>
        <span class="post__dot" aria-hidden="true"></span>
        <span>${p.readingTime} min read</span>
        ${
          p.featured
            ? '<span class="post-card__flag">★ Featured</span>'
            : ''
        }
      </span>
      <span class="post-card__title">${esc(p.title)}</span>
      <span class="post-card__sum">${esc(p.summary)}</span>
      ${
        p.tags.length
          ? `<span class="post-card__tags">${p.tags
              .map((t) => `<span class="tag-pill">${esc(t)}</span>`)
              .join('')}</span>`
          : ''
      }
    </span>
  </a>`;
}

function render() {
  if (!list) return;

  const featured = posts.filter((p) => p.featured);
  const rest = posts.filter((p) => !p.featured);
  const visible = [...featured, ...rest].filter(matches);

  if (countEl) {
    countEl.textContent = `${posts.length} post${posts.length === 1 ? '' : 's'}`;
  }

  if (!posts.length) {
    list.innerHTML = `<p class="posts__empty">No posts yet. Drop a markdown file in <code>content/blog/</code> and push.</p>`;
    return;
  }
  if (!visible.length) {
    list.innerHTML = `<p class="posts__empty">Nothing matches that. <button class="link" type="button" id="clear-filters">Clear filters</button></p>`;
    document.getElementById('clear-filters')?.addEventListener('click', () => {
      activeTag = '';
      query = '';
      if (searchEl) searchEl.value = '';
      renderFilters();
      render();
    });
    return;
  }

  list.innerHTML = visible.map(card).join('');
  revealWithin(list);
}

filtersEl?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-tag]');
  if (!btn) return;
  activeTag = btn.dataset.tag === activeTag ? '' : btn.dataset.tag;
  const url = new URL(location.href);
  if (activeTag) url.searchParams.set('tag', activeTag);
  else url.searchParams.delete('tag');
  history.replaceState(null, '', url);
  // Update the pressed state in place. Re-rendering the chips would replace the
  // button the user just clicked and throw away keyboard focus.
  filtersEl.querySelectorAll('[data-tag]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.tag === activeTag))
  );
  render();
});

let debounce;
searchEl?.addEventListener('input', (e) => {
  clearTimeout(debounce);
  const value = e.target.value;
  debounce = setTimeout(() => {
    query = value.trim();
    render();
  }, 120);
});

renderFilters();
render();
initSite();
initMotion();
