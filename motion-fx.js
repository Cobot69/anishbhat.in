/* ═══════════════════════════════════════════════════════════════════
   MOTION LAYER
   Built on `motion` (motion.dev) — the vanilla package by the author of
   Framer Motion. Same spring physics and scroll API, no React needed.

   Everything here is progressive enhancement. The CSS already renders a
   complete, readable page on its own; this layer only takes over once it
   has loaded, and bows out entirely under prefers-reduced-motion.
   ═══════════════════════════════════════════════════════════════════ */

import { animate, inView, scroll, stagger, press } from 'motion';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = () => window.matchMedia('(hover: hover)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* Springs used across the site, so everything moves with one personality. */
const SPRING = { type: 'spring', stiffness: 180, damping: 24, mass: 0.9 };
const SPRING_SOFT = { type: 'spring', stiffness: 120, damping: 20, mass: 1 };
const SPRING_SNAP = { type: 'spring', stiffness: 420, damping: 30, mass: 0.6 };

/* ─────────────── 1. Reveal: spring entrances with stagger ─────────────── */

function initReveal() {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!items.length) return;

  if (reduced()) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  items.forEach((el) => {
    const kind = el.getAttribute('data-reveal') || '';
    const from =
      kind === 'left'
        ? { opacity: 0, x: -34 }
        : kind === 'right'
          ? { opacity: 0, x: 34 }
          : kind === 'scale'
            ? { opacity: 0, scale: 0.94, y: 20 }
            : kind === 'fade'
              ? { opacity: 0 }
              : { opacity: 0, y: 28 };

    const delay = parseFloat(getComputedStyle(el).getPropertyValue('--reveal-delay')) || 0;
    animate(el, from, { duration: 0 });
    el.classList.add('is-in'); // so the CSS never re-hides it

    inView(
      el,
      () => {
        animate(
          el,
          { opacity: 1, x: 0, y: 0, scale: 1 },
          { ...SPRING, delay: delay + 0.04 }
        );
      },
      { amount: 0.15, margin: '0px 0px -8% 0px' }
    );
  });
}

/* Children of a container arrive one after another. */
function initStaggerGroups() {
  if (reduced()) return;
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    const kids = [...group.children];
    if (!kids.length) return;
    animate(kids, { opacity: 0, y: 26 }, { duration: 0 });
    inView(
      group,
      () => {
        animate(
          kids,
          { opacity: 1, y: 0 },
          { ...SPRING, delay: stagger(0.07) }
        );
      },
      { amount: 0.12 }
    );
  });
}

/* An anchor jump or deep link can skip whole sections, so IntersectionObserver
   never sees them and they stay at opacity 0. Sweep anything that is already
   at or above the fold and make sure it is visible. */
function initRevealRescue() {
  if (reduced()) return;
  let queued = false;
  const sweep = () => {
    queued = false;
    document.querySelectorAll('[data-reveal], [data-stagger] > *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) return;
      if (parseFloat(getComputedStyle(el).opacity) > 0.05) return;
      animate(el, { opacity: 1, x: 0, y: 0, scale: 1 }, { duration: 0.45 });
    });
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    setTimeout(sweep, 260);
  };
  window.addEventListener('hashchange', queue);
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('load', queue);
  queue();
}

/* ─────────────── 2. Hero: scroll-linked depth ─────────────── */

function initHeroParallax() {
  if (reduced()) return;
  const hero = document.querySelector('.hero');
  // The portrait itself carries [data-reveal], and that animation owns its
  // transform. Drive the wrapper so the two never fight over the same property.
  const visual = document.querySelector('.hero__visual');
  const copy = document.querySelector('.hero__copy');
  if (!hero || !visual) return;

  // Two planes drifting at different rates reads as depth without a 3D scene.
  scroll(animate(visual, { y: [0, -70] }, { ease: 'linear' }), {
    target: hero,
    offset: ['start start', 'end start'],
  });
  if (copy) {
    scroll(animate(copy, { y: [0, -24], opacity: [1, 0.55] }, { ease: 'linear' }), {
      target: hero,
      offset: ['start start', 'end start'],
    });
  }
}

/* ─────────────── 3. Headline: words rise on entry ─────────────── */

function initHeadlines() {
  if (reduced()) return;
  document.querySelectorAll('[data-words]').forEach((h) => {
    if (h.dataset.wordsDone) return;
    const words = h.textContent.trim().split(/\s+/);
    h.dataset.wordsDone = '1';
    h.setAttribute('aria-label', h.textContent.trim());
    h.textContent = '';
    const spans = words.map((w) => {
      const outer = document.createElement('span');
      outer.className = 'word';
      outer.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.textContent = w;
      outer.appendChild(inner);
      h.appendChild(outer);
      h.appendChild(document.createTextNode(' '));
      return inner;
    });
    animate(spans, { y: '110%', opacity: 0 }, { duration: 0 });
    inView(
      h,
      () => animate(spans, { y: '0%', opacity: 1 }, { ...SPRING_SOFT, delay: stagger(0.045) }),
      { amount: 0.4 }
    );
  });
}

/* ─────────────── 4. Stats count up ─────────────── */

function initCountUp() {
  const nums = document.querySelectorAll('[data-count]');
  if (!nums.length || reduced()) return;

  nums.forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const suffix = el.textContent.trim().replace(/[\d.]/g, '');
    let done = false;

    const run = () => {
      if (done) return;
      done = true;
      animate(0, target, {
        duration: 1.1,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: (v) => {
          el.textContent = `${Math.round(v)}${suffix}`;
        },
      });
    };

    // Only blank it out while it is still off screen, so a reader never sees
    // the real figure replaced by a zero.
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.textContent = `0${suffix}`;
      inView(el, run, { amount: 0.3 });
      // A fast scroll can outrun IntersectionObserver; this is the backstop.
      const guard = () => {
        if (done) return;
        if (el.getBoundingClientRect().top < window.innerHeight) {
          run();
          window.removeEventListener('scroll', guard);
        }
      };
      window.addEventListener('scroll', guard, { passive: true });
      setTimeout(() => {
        if (!done && el.getBoundingClientRect().top < window.innerHeight) run();
      }, 1200);
    } else {
      el.textContent = `0${suffix}`;
      run();
    }
  });
}

/* ─────────────── 5. Marquee that answers the scroll ─────────────── */

function initMarquee() {
  const track = document.getElementById('marquee-track');
  const marquee = track?.closest('.marquee');
  if (!track || !marquee) return;

  // Duplicate once so the loop has something to wrap into.
  track.innerHTML += track.innerHTML;
  if (reduced()) return;

  track.style.animation = 'none';
  track.style.willChange = 'transform';

  let x = 0;
  let last = window.scrollY;
  let velocity = 0;
  let running = false;
  let raf = null;
  const BASE = 0.45;

  const loop = () => {
    const half = track.scrollWidth / 2 || 1;
    const now = window.scrollY;
    velocity = (now - last) * 0.9 + velocity * 0.82; // smoothed, so it glides back
    last = now;

    // Scrolling down speeds it up, scrolling up can push it backwards.
    x -= BASE + clamp(velocity * 0.22, -9, 9);
    if (x <= -half) x += half;
    if (x > 0) x -= half;

    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    raf = requestAnimationFrame(loop);
  };

  // Only burn frames while it is actually on screen.
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) {
      running = true;
      last = window.scrollY;
      raf = requestAnimationFrame(loop);
    } else if (!e.isIntersecting && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  });
  io.observe(marquee);
}

/* ─────────────── 6. Magnetic buttons with a spring return ─────────────── */

function initMagnetic() {
  if (reduced() || !canHover()) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = 0.3;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      animate(
        el,
        {
          x: (e.clientX - r.left - r.width / 2) * strength,
          y: (e.clientY - r.top - r.height / 2) * strength,
        },
        SPRING_SNAP
      );
    });
    el.addEventListener('pointerleave', () => {
      animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 260, damping: 18 });
    });
  });
}

/* ─────────────── 7. Cards tilt toward the cursor ─────────────── */

function initTilt() {
  if (reduced() || !canHover()) return;
  const cards = document.querySelectorAll('.work-card, .post-card');
  let frame = null;

  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        // Composed in CSS alongside the hover lift, so neither clobbers the other.
        card.style.setProperty('--ry', `${clamp(px * 7, -7, 7)}deg`);
        card.style.setProperty('--rx', `${clamp(-py * 7, -7, 7)}deg`);
      });
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/* ─────────────── 8. Nav: a highlight that slides between links ─────────────── */

function initNavIndicator() {
  const list = document.getElementById('nav-links');
  if (!list) return;
  const links = [...list.querySelectorAll('a')];
  if (!links.length) return;

  const pill = document.createElement('span');
  pill.className = 'nav__pill';
  pill.setAttribute('aria-hidden', 'true');
  list.appendChild(pill);

  let shown = false;
  const moveTo = (link, instant) => {
    if (!link || !canHover()) return;
    const l = link.getBoundingClientRect();
    const p = list.getBoundingClientRect();
    animate(
      pill,
      { x: l.left - p.left, width: l.width, opacity: 1 },
      instant || !shown ? { duration: 0 } : SPRING_SNAP
    );
    shown = true;
  };
  const hide = () => animate(pill, { opacity: 0 }, { duration: 0.25 });

  links.forEach((a) => a.addEventListener('pointerenter', () => moveTo(a)));
  list.addEventListener('pointerleave', () => {
    const active = list.querySelector('a.is-active');
    active ? moveTo(active) : hide();
  });

  const settle = () => {
    const active = list.querySelector('a.is-active');
    active ? moveTo(active, true) : hide();
  };
  settle();
  window.addEventListener('resize', settle);
  new MutationObserver(settle).observe(list, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

/* ─────────────── 9. Scroll progress, spring-smoothed ─────────────── */

function initProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  bar.style.transformOrigin = '0 50%';
  scroll((progress) => {
    bar.style.transform = `scaleX(${progress})`;
  });
}

/* ─────────────── 10. Press feedback everywhere, including touch ─────────────── */

function initPress() {
  if (reduced()) return;
  const targets = document.querySelectorAll(
    '.btn, .work-card, .post-card, .social-row, a.contact-card, .icon-btn, .theme-toggle, .tag-pill'
  );
  targets.forEach((el) => {
    press(el, () => {
      animate(el, { scale: 0.975 }, { duration: 0.12 });
      return () => animate(el, { scale: 1 }, SPRING_SNAP);
    });
  });
}

/* ─────────────── 11. Theme toggle spin ─────────────── */

function initThemeSpin() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle || reduced()) return;
  toggle.addEventListener('click', () => {
    animate(toggle, { rotate: [0, 180] }, { ...SPRING, duration: 0.6 });
  });
}

/* ─────────────── 12. Article images rise into place ─────────────── */

function initProseMedia() {
  if (reduced()) return;
  const media = document.querySelectorAll('.prose img, .post__cover img, .post-figure, .code-block');
  media.forEach((el) => {
    animate(el, { opacity: 0, y: 22 }, { duration: 0 });
    inView(el, () => animate(el, { opacity: 1, y: 0 }, SPRING), { amount: 0.1 });
  });
}

/* ─────────────────────────── boot ─────────────────────────── */

export function initMotion() {
  document.documentElement.classList.add('motion-on');
  initReveal();
  initStaggerGroups();
  initRevealRescue();
  initHeadlines();
  initHeroParallax();
  initCountUp();
  initMarquee();
  initMagnetic();
  initTilt();
  initNavIndicator();
  initProgress();
  initPress();
  initThemeSpin();
  initProseMedia();
}

/* Re-run reveal on content rendered after boot (work grid, blog list). */
export function revealWithin(root) {
  if (reduced()) {
    root.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    return;
  }
  root.querySelectorAll('[data-reveal]').forEach((el) => {
    const delay = parseFloat(getComputedStyle(el).getPropertyValue('--reveal-delay')) || 0;
    animate(el, { opacity: 0, y: 24, scale: 0.98 }, { duration: 0 });
    el.classList.add('is-in');
    inView(
      el,
      () => animate(el, { opacity: 1, y: 0, scale: 1 }, { ...SPRING, delay: delay + 0.03 }),
      { amount: 0.12 }
    );
  });
  initTilt();
  initPress();
}
