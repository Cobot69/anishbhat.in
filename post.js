/* ═══════════════════════════════════════════════════════════════════
   ARTICLE PAGE — table-of-contents scrollspy on top of shared site JS.
   ═══════════════════════════════════════════════════════════════════ */

import { inject } from '@vercel/analytics';
import { initSite } from './site.js';
import { initMotion } from './motion-fx.js';

inject();

function initTocSpy() {
  const links = [...document.querySelectorAll('.post-toc__item a')];
  if (!links.length) return;

  const map = new Map();
  links.forEach((a) => {
    const el = document.querySelector(a.getAttribute('href'));
    if (el) map.set(el, a);
  });
  if (!map.size) return;

  let current = null;
  const setActive = (a) => {
    if (current === a) return;
    links.forEach((l) => l.classList.remove('is-active'));
    a?.classList.add('is-active');
    current = a;
  };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        setActive(map.get(visible[0].target));
        return;
      }
      // Nothing in the band: fall back to the last heading above the fold.
      const above = [...map.keys()].filter(
        (el) => el.getBoundingClientRect().top < window.innerHeight * 0.3
      );
      if (above.length) setActive(map.get(above[above.length - 1]));
    },
    { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
  );

  map.forEach((_, el) => io.observe(el));
}

/** Give every embedded table/figure a sensible fallback if an image 404s. */
function initImageFallback() {
  const hide = (img) => {
    const fig = img.closest('figure');
    if (fig) fig.style.display = 'none';
    else img.style.display = 'none';
  };
  document.querySelectorAll('.prose img, .post__cover img').forEach((img) => {
    // The error may already have fired before this script ran.
    if (img.complete && img.naturalWidth === 0) {
      hide(img);
      return;
    }
    img.addEventListener('error', () => hide(img), { once: true });
  });
}

initSite();
initMotion();
initTocSpy();
initImageFallback();
