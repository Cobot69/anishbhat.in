/* ═══════════════════════════════════════════════════════════════════
   SHARED SITE BEHAVIOUR
   Loaded by every page: theme, nav, reveal-on-scroll, progress bar,
   back-to-top, smooth anchors, magnetic buttons, copy buttons.
   ═══════════════════════════════════════════════════════════════════ */

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ─── Theme ─── */
export function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const meta = document.querySelector('meta[name="theme-color"]');

  const apply = (theme) => {
    root.setAttribute('data-theme', theme);
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0d0f14' : '#f2f0ec');
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* private mode — the in-memory attribute is enough */
    }
  };

  toggle?.addEventListener('click', () => {
    apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // Light is the default; the OS preference is deliberately not followed.
}

/* ─── Nav: sticky state, hide on scroll down, mobile menu, active link ─── */
export function initNav() {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');
  if (!nav) return;

  let last = window.scrollY;
  let ticking = false;

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-stuck', y > 24);
    const menuOpen = links?.classList.contains('is-open');
    nav.classList.toggle('is-hidden', y > 420 && y > last + 4 && !menuOpen);
    last = y;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  const closeMenu = () => {
    burger?.classList.remove('is-open');
    links?.classList.remove('is-open');
    burger?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  burger?.addEventListener('click', () => {
    const open = !links.classList.contains('is-open');
    burger.classList.toggle('is-open', open);
    links.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  // Active section highlighting (home page only).
  const anchors = [...(links?.querySelectorAll('a[href^="#"]') || [])];
  if (!anchors.length) return;
  const sections = anchors
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        anchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  sections.forEach((s) => io.observe(s));
}

/* ─── Reveal on scroll ─── */
/* ─── Scroll progress bar ─── */
/* ─── Back to top ─── */
export function initToTop() {
  const btn = document.getElementById('to-top');
  if (!btn) return;
  const update = () => btn.classList.toggle('is-visible', window.scrollY > 900);
  window.addEventListener('scroll', update, { passive: true });
  btn.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  );
  update();
}

/* ─── Smooth anchor scrolling that respects the fixed nav ─── */
export function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const navH = document.getElementById('nav')?.offsetHeight ?? 0;
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - navH - 14,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
    history.replaceState(null, '', id);
  });
}

/* ─── Magnetic hover on [data-magnetic] ─── */
/* ─── Copy-to-clipboard buttons (code blocks + share link) ─── */
export function initCopy() {
  document.addEventListener('click', async (e) => {
    const codeBtn = e.target.closest('[data-copy]');
    const linkBtn = e.target.closest('[data-copy-link]');
    const btn = codeBtn || linkBtn;
    if (!btn) return;

    const text = linkBtn
      ? linkBtn.dataset.url || window.location.href
      : btn.closest('.code-block')?.querySelector('code')?.innerText || '';
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    const original = codeBtn ? btn.textContent : null;
    if (codeBtn) {
      btn.textContent = 'Copied';
      setTimeout(() => {
        btn.textContent = original;
      }, 1600);
    } else {
      btn.classList.add('is-copied');
      setTimeout(() => btn.classList.remove('is-copied'), 1600);
    }
  });
}

/* ─── Cursor-following light on glass cards ─── */
/* ─── Footer year ─── */
export function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

export function initSite() {
  initTheme();
  initNav();
  initToTop();
  initAnchors();
  initCopy();
  initYear();
  // reveal, progress, magnetism and the marquee live in motion-fx.js
}
