/* ═══════════════════════════════════════════════════════════════════
   HOME PAGE
   ═══════════════════════════════════════════════════════════════════ */

import { inject } from '@vercel/analytics';
import posts from 'virtual:blog-posts';
import { initSite } from './site.js';
import { initMotion, revealWithin } from './motion-fx.js';

inject();

/* ─────────────────────────────────────────────────────────────────
   CONTACT FORM
   Paste your free Web3Forms access key (https://web3forms.com) here
   and the form posts straight to your inbox. Left empty, the form
   falls back to opening the visitor's mail client — it never
   pretends to have sent something it didn't.
   ───────────────────────────────────────────────────────────────── */
const WEB3FORMS_KEY = '';
const CONTACT_EMAIL = 'bhata744@gmail.com';

/* ─────────────────────── PROJECTS ─────────────────────── */

const projects = [
  {
    id: 'svarra',
    title: 'Svarra',
    tag: 'Agents / Voice',
    image: '/images/svarra.png',
    description:
      'Multi-Agent AI Voice Automation Platform handling autonomous inbound/outbound voice calls at scale.',
    problemSolved:
      'Automating complex conversational workflows like lead qualification, appointment booking, and follow-ups securely.',
    architecture:
      'Built a scalable backend system using Python/FastAPI with clean OOP architecture. Integrated Vapi and Twilio for telephony, n8n for event-driven webhook handling, and Supabase for shared centralized state across 4 specialized agents.',
    techStack: ['Python', 'Next.js', 'FastAPI', 'PostgreSQL', 'Supabase', 'Vapi', 'Twilio', 'n8n', 'GitHub', 'Vercel'],
    keyOutcomes: [
      'Exposed modular REST APIs for 4 specialized agents.',
      'Implemented idempotent webhook handling for CRM updates and calendar bookings.',
      'Delivered a real-time analytics dashboard tracking call duration, cost, and conversion rates.',
      'Enabled multi-lingual voice interactions for the Indian market.',
    ],
    githubLink: '',
    liveLink: 'https://svaraa-the-autonomous-ai-voice-infr.vercel.app/dashboard',
    documentLink: '',
  },
  {
    id: 'offline-p2p-blockchain',
    title: 'Offline P2P Blockchain Wallet',
    tag: 'Blockchain',
    image: '/images/project4.png',
    description:
      'A decentralized offline peer-to-peer blockchain payment system that enables secure financial transactions without internet connectivity.',
    problemSolved:
      'Financial inclusion in India remains a challenge where internet connectivity is unreliable. Traditional digital payments exclude millions. This solution prevents double-spending offline and ensures trustless transactions without continuous internet access.',
    architecture:
      'Uses React and Firebase for the UI/UX, along with ethers.js for Ethereum blockchain interactions. Transactions are signed locally, managed via SQLite, exchanged through device-to-device protocols (QR code, NFC, Bluetooth), and optimistically synced to the blockchain upon regaining connectivity.',
    techStack: ['React', 'Firebase', 'ethers.js', 'SQLite', 'Blockchain', 'Cryptography'],
    keyOutcomes: [
      'Built a secure, truly offline-first decentralized payment system',
      'Eliminated reliance on continuous internet connectivity for rural users',
      'Solved offline double-spending via local nonce tracking and on-chain validation',
    ],
    githubLink: 'https://github.com/anish-bhat',
    liveLink: 'https://p2p-app-bay.vercel.app/',
    documentLink: '/sih_presentation.pdf',
  },
  {
    id: 'embedded-adas',
    title: 'Embedded ADAS Prototype',
    tag: 'Edge AI',
    image: '/images/project1.png',
    description:
      'Designed an end-to-end embedded Advanced Driver Assistance System integrating realtime object detection, lane detection, ultrasonic sensing, and motor control.',
    problemSolved:
      'Building an affordable and deployable ADAS prototype on low-power edge hardware.',
    architecture:
      'Deployed a custom-trained YOLOv12n model optimized using INT8 quantization, achieving ~6 FPS during isolated inference. Integrated perception, sensing, and actuation into a complete perception-control pipeline operating at ~1 FPS under resource constraints.',
    techStack: ['Raspberry Pi', 'YOLOv12n', 'INT8 Quantization', 'Flask'],
    keyOutcomes: [
      'Achieved ~6 FPS real-time object detection inference on a Raspberry Pi.',
      'Integrated ultrasonic sensors and motor control for real-world interaction.',
      'Developed a Flask-based web interface for real-time visualization, telemetry, and experimental evaluation.',
    ],
    githubLink: 'https://github.com/Cobot69/embedded-adas-yolo',
    liveLink: '',
    documentLink: '',
  },
  {
    id: 'yolo-optimob',
    title: 'YOLO-OptiMob',
    tag: 'Optimization',
    image: '/images/project2.png',
    description:
      'Built a complete optimization pipeline for deploying YOLO11 object detection models on resource-constrained edge devices.',
    problemSolved:
      'Massive memory footprints and slow inference times of default object detection models on mobile devices.',
    architecture:
      'Created a custom dataset with 7 object classes. Applied L1 unstructured pruning (optimal at 40%) and post-training INT8 quantization. Converted the optimized models to TFLite.',
    techStack: ['YOLO11', 'TFLite', 'L1 Pruning', 'INT8 Quantization'],
    keyOutcomes: [
      'Selected 40% L1 unstructured pruning as optimal trade-off.',
      'Reduced model size from 11.4 MB to 2.5 MB.',
      'Successfully converted to TFLite for deployment on Android-based edge platforms.',
    ],
    githubLink: 'https://github.com/Cobot69/yolo-optimob-edge-optimization',
    liveLink: '',
    documentLink: '',
  },
  {
    id: 'vision-language-scene',
    title: 'Vision-Language Scene Understanding (BLIP)',
    tag: 'Vision-Language',
    image: '/images/project3.png',
    description:
      'Developed a real-time vision-language system using BLIP to generate natural language scene descriptions from live visual input.',
    problemSolved:
      'Enabling semantic, natural language reasoning over complex visual scenes rather than just bounding boxes.',
    architecture:
      'Trained and fine-tuned BLIP on a custom dataset to understand real-world contextual object relationships. Integrated object detection, tracking, and counting to dynamically condition scene descriptions.',
    techStack: ['BLIP', 'PyTorch', 'Vision-Language Models'],
    keyOutcomes: [
      'Generated structured textual representations of scenes to enable downstream reasoning by large language models.',
      'Achieved 82% accuracy through dataset curation, fine-tuning, and inference optimization.',
    ],
    githubLink: '',
    liveLink: 'https://blind-user.vercel.app/',
    documentLink: '',
  },
  {
    id: 'agentic-rag-medical',
    title: 'Agentic RAG Medical Data Extractor',
    tag: 'RAG',
    image: '/images/project5.png',
    description:
      'Designed a medical document RAG pipeline using Gemini embeddings, Pinecone, Firebase, and GCP APIs.',
    problemSolved:
      'Extracting highly specific, structured summaries from massive, unstructured medical PDFs securely.',
    architecture:
      'Automated the complete workflow using Docker and n8n, passing unstructured PDFs into chunking and embedding pipelines.',
    techStack: ['Gemini Embeddings', 'Pinecone', 'Firebase', 'GCP API', 'Docker', 'n8n'],
    keyOutcomes: [
      'Extracted structured summaries from unstructured medical PDFs for research use.',
      'Automated the workflow reliably via Docker and n8n.',
    ],
    githubLink: 'https://github.com/Cobot69/RAG_For_Medical',
    liveLink: '',
    documentLink: '',
  },
  {
    id: 'elderly-care',
    title: 'Elderly Care Full-Stack Platform',
    tag: 'Full-Stack',
    image: '/images/project6.png',
    description:
      'Developed a full-stack platform enabling ambulance booking, medicine ordering, and elderly care services.',
    problemSolved:
      'Providing an accessible, all-in-one care hub for elderly patients to manage their critical services.',
    architecture:
      'Built using React, Node.js, MongoDB, and Firebase authentication with real-time workflows for service booking.',
    techStack: ['MERN', 'Firebase', 'MongoDB', 'React', 'Node.js'],
    keyOutcomes: [
      'Delivered a robust, real-time application for medicine and ambulance orchestration.',
      'Secured platform with Firebase Auth.',
    ],
    githubLink: 'https://github.com/Cobot69/htmlElderne',
    liveLink: '',
    documentLink: '',
  },
];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function renderWorkGrid() {
  const grid = document.getElementById('work-grid');
  if (!grid) return;

  grid.innerHTML = projects
    .map(
      (p, i) => `
    <button class="work-card" type="button" data-project="${p.id}" data-reveal="scale" style="--reveal-delay:${(
        i % 3
      ) * 0.08}s" aria-haspopup="dialog">
      <span class="work-card__media">
        <img src="${p.image}" alt="${esc(p.title)}" loading="lazy" decoding="async" width="640" height="400" />
        <span class="work-card__badge"><span class="dot" aria-hidden="true"></span>${esc(p.tag)}</span>
      </span>
      <span class="work-card__body">
        <span class="work-card__title">${esc(p.title)}</span>
        <span class="work-card__desc">${esc(p.description)}</span>
        <span class="work-card__foot">
          <span class="work-card__stack">${esc(p.techStack.slice(0, 3).join(' · '))}</span>
          <span class="work-card__cue">Case study
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>
          </span>
        </span>
      </span>
    </button>`
    )
    .join('');

  revealWithin(grid);
}

function initProjectModal() {
  const modal = document.getElementById('project-modal');
  if (!modal) return;

  const panel = document.getElementById('modal-panel');
  const media = document.getElementById('modal-media');
  const title = document.getElementById('modal-title');
  const desc = document.getElementById('modal-desc');
  const problem = document.getElementById('modal-problem');
  const architecture = document.getElementById('modal-architecture');
  const outcomes = document.getElementById('modal-outcomes');
  const stack = document.getElementById('modal-stack');
  const links = document.getElementById('modal-links');
  let lastFocused = null;

  const open = (id) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    lastFocused = document.activeElement;

    media.style.backgroundImage = `url('${p.image}')`;
    title.textContent = p.title;
    desc.textContent = p.description;
    problem.textContent = p.problemSolved;
    architecture.textContent = p.architecture;
    outcomes.innerHTML = p.keyOutcomes.map((o) => `<li>${esc(o)}</li>`).join('');
    stack.innerHTML = p.techStack.map((t) => `<span class="tag-pill">${esc(t)}</span>`).join('');

    const linkParts = [];
    if (p.liveLink) {
      linkParts.push(
        `<a class="btn btn--solid btn--sm" href="${p.liveLink}" target="_blank" rel="noopener">Live demo <span class="btn__arrow" aria-hidden="true">↗</span></a>`
      );
    }
    if (p.githubLink) {
      linkParts.push(
        `<a class="btn btn--ghost btn--sm" href="${p.githubLink}" target="_blank" rel="noopener">Source code <span class="btn__arrow" aria-hidden="true">↗</span></a>`
      );
    }
    if (p.documentLink) {
      linkParts.push(
        `<a class="btn btn--ghost btn--sm" href="${p.documentLink}" target="_blank" rel="noopener">Presentation <span class="btn__arrow" aria-hidden="true">↗</span></a>`
      );
    }
    links.innerHTML = linkParts.join('');

    modal.hidden = false;
    // Flush layout so the transition has a start value. requestAnimationFrame
    // is throttled in background tabs, which would leave the modal invisible.
    void modal.offsetWidth;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    panel.scrollTop = 0;
    modal.querySelector('.modal__close')?.focus();
  };

  const close = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      modal.hidden = true;
    }, 400);
    lastFocused?.focus?.();
  };

  document.addEventListener('click', (e) => {
    const card = e.target.closest('[data-project]');
    if (card) {
      open(card.dataset.project);
      return;
    }
    if (e.target.closest('[data-modal-close]')) close();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
  });
}

/* ─────────────────────── RESEARCH ─────────────────────── */

function initResearchAccordion() {
  const papers = [...document.querySelectorAll('.paper')];
  if (!papers.length) return;

  papers.forEach((paper) => {
    const head = paper.querySelector('.paper__head');
    const toggleText = head?.querySelector('.paper__toggle');
    if (!head) return;

    head.addEventListener('click', () => {
      const willOpen = !paper.classList.contains('is-open');
      // One open at a time keeps the list scannable.
      papers.forEach((p) => {
        p.classList.remove('is-open');
        p.querySelector('.paper__head')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        paper.classList.add('is-open');
        head.setAttribute('aria-expanded', 'true');
      }
      toggleText?.setAttribute('aria-hidden', 'true');
    });
  });
}

/* ─────────────────────── WRITING FEED ─────────────────────── */

function renderWritingFeed() {
  const feed = document.getElementById('writing-feed');
  if (!feed) return;

  if (!posts.length) {
    feed.innerHTML = `<p class="muted" style="padding:22px 0">First post coming soon. <a class="link" href="/blog.html">Browse the blog</a></p>`;
    return;
  }

  feed.innerHTML = posts
    .slice(0, 4)
    .map(
      (p) => `
    <a class="feed-item" href="${p.url}">
      <time class="feed-item__date" datetime="${p.dateISO}">${esc(p.dateLabel)}</time>
      <span>
        <span class="feed-item__title">${esc(p.title)}</span>
        <span class="feed-item__sum">${esc(p.summary)}</span>
      </span>
      <span class="feed-item__read">${p.readingTime} min</span>
    </a>`
    )
    .join('');
}

/* ─────────────────────── CONTACT ─────────────────────── */

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const note = document.getElementById('cf-note');
  const submit = document.getElementById('cf-submit');

  const say = (msg, state) => {
    note.textContent = msg;
    note.className = `form__note${state ? ` is-${state}` : ''}`;
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return; // honeypot tripped

    if (!data.name?.trim() || !data.email?.trim() || !data.message?.trim()) {
      say('Please fill in your name, email and message.', 'err');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      say('That email address does not look right.', 'err');
      return;
    }

    // No form backend configured → hand off to the visitor's mail client.
    if (!WEB3FORMS_KEY) {
      const subject = encodeURIComponent(`Portfolio enquiry from ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      say('Opening your email app — or write to bhata744@gmail.com directly.');
      return;
    }

    const original = submit.innerHTML;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    say('');

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Portfolio enquiry from ${data.name}`,
          from_name: 'anishbhat.in',
          ...data,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success) {
        form.reset();
        say('Message sent. I will get back to you soon.', 'ok');
      } else {
        say(json.message || 'Something went wrong. Please email bhata744@gmail.com.', 'err');
      }
    } catch {
      say('Network error. Please email bhata744@gmail.com instead.', 'err');
    } finally {
      submit.disabled = false;
      submit.innerHTML = original;
    }
  });
}

/* ─────────────────────── BOOT ─────────────────────── */

renderWorkGrid();
renderWritingFeed();
initSite();
initMotion();
initProjectModal();
initResearchAccordion();
initContactForm();
