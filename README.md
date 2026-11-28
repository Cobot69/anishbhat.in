# anishbhat.in

Personal site of Anish Bhat — AI engineer. Static, no framework: Vite + vanilla
HTML/CSS/JS, with a markdown-driven blog that builds to static pages.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # → dist/
npm run preview    # serve the built dist/
```

`npm run build` runs `vite build` and then `scripts/build-blog.mjs`, which emits
one static page per markdown post plus `sitemap.xml` and `rss.xml`. Vercel runs
the same command — nothing extra to configure.

## Publishing a blog post

Add a markdown file to `content/blog/` and push. See **[WRITING.md](WRITING.md)**
for the full guide, or:

```bash
npm run new:post -- "Your post title"
```

## Pages

| URL | Source |
| --- | --- |
| `/` | `index.html` + `main.js` |
| `/blog.html` | `blog.html` + `blog.js` |
| `/blog/<slug>/` | `content/blog/*.md` rendered into `post.html` |
| `/rss.xml`, `/sitemap.xml` | generated at build time |

## Editing content

| What | Where |
| --- | --- |
| Projects (titles, architecture, outcomes, links, images) | the `projects` array in `main.js` |
| Research papers | the `#research` section in `index.html` |
| Experience, journey, about, contact | their sections in `index.html` |
| **Your profile photo** | `public/profile.png` — replace the file, keep the name |
| Project images | `public/images/project1-6.png`, `public/images/svarra.png` |
| Blog images | `public/images/blog/` |
| Résumé PDF | `public/Anish_AIML_007.pdf` |
| Contact form backend | `WEB3FORMS_KEY` at the top of `main.js` (empty = mailto fallback) |

## Design system

All colours, type and spacing are CSS custom properties at the top of
`style.css`, with a full dark-mode set under `:root[data-theme='dark']`. Change a
token there and it propagates everywhere. `blog.css` adds the article and index
styles on top.
