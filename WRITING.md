# How to publish a blog post

Everything on `/blog.html` and under `/blog/<slug>/` is generated from markdown
files in **`content/blog/`**. There is no CMS, no database and no dashboard:
add a file, push to GitHub, Vercel rebuilds and the post is live.

---

## The 30-second version

```bash
npm run new:post -- "Why our RAG pipeline kept hallucinating"
```

That creates `content/blog/2026-11-24-why-our-rag-pipeline-kept-hallucinating.md`
with today's date and the slug already filled in. Write the post, delete the
`draft: true` line, then:

```bash
git add . && git commit -m "post: RAG hallucinations" && git push
```

Vercel builds and the post appears at
`https://anishbhat.in/blog/why-our-rag-pipeline-kept-hallucinating/`, on the blog
index, in the "Writing" section of the home page, in `sitemap.xml` and in
`rss.xml`. Nothing else needs editing.

You can also just copy `content/blog/_TEMPLATE.md` by hand — the script is only a
shortcut.

---

## File naming

| File name | Published URL |
| --- | --- |
| `2026-11-24-my-post.md` | `/blog/my-post/` |
| `my-post.md` | `/blog/my-post/` |
| any name + `slug: custom` in front matter | `/blog/custom/` |

The `YYYY-MM-DD-` prefix is stripped from the URL. It only exists to keep the
folder sorted on disk — the actual ordering comes from the `date:` field.

Files starting with `_` (like `_TEMPLATE.md`) are ignored.

---

## Front matter

The block between the two `---` lines at the top of the file.

```yaml
---
title: "The full title of the post"      # required
date: 2026-11-24                         # required — YYYY-MM-DD
category: Case Study                     # one word shown above the title
tags: [RAG, Evaluation]                  # filter chips on the blog index
summary: "Shown on the index, in Google results and in link previews."
cover: /images/blog/rag-cover.png        # optional, also the social share image
coverAlt: "Diagram of the retrieval pipeline"
updated: 2026-12-02                      # optional, adds an "Updated …" line
featured: true                           # optional, pins to the top of the index
draft: true                              # optional, hides it from the built site
---
```

Only `title` and `date` are strictly required. If you leave out `summary`, the
first ~180 characters of the post are used. If you leave out `readingTime`, it is
calculated at ~200 words per minute.

**Timestamps.** `date:` drives the ordering, the visible date, the `<time>`
element, the RSS `pubDate`, the sitemap `lastmod` and the `datePublished` in the
structured data. Set it once and it is consistent everywhere.

---

## What you can write

Standard GitHub-flavoured Markdown, plus:

### Headings → table of contents

`##` and `###` headings automatically build the sticky table of contents beside
the post and get their own anchor links. `#` is reserved for the title, so start
at `##`.

### Code

````markdown
```python
model = AutoModel.from_pretrained("bert-base-uncased")
```
````

Syntax highlighting happens at build time (no JS cost for the reader), with a
language label and a copy button. Any language [highlight.js](https://highlightjs.org/)
knows will work.

### Images

Put the files in **`public/images/blog/`**, then reference them from the site root:

```markdown
![This alt text also becomes the caption](/images/blog/pipeline.png)
```

Note the leading `/` — it is the site root, not a relative path.

### YouTube

Paste the URL on a line of its own:

```markdown
https://www.youtube.com/watch?v=VIDEO_ID
```

It becomes a responsive, privacy-friendly (`youtube-nocookie`) embed.

### Math

Inline with single dollars — `$E = mc^2$` — and display with double:

```markdown
$$
\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$
```

Rendered with KaTeX at build time.

### Tables, quotes, lists

All standard Markdown. Blockquotes (`>`) render as pull quotes.

---

## Previewing before you push

```bash
npm run dev
```

Then open <http://localhost:3000/blog.html>. Markdown files are watched — save
the file and the browser reloads. Drafts (`draft: true`) **are** visible at their
URL in dev, so you can review them, but they never appear in a build.

---

## Checklist before pushing

- [ ] `title` and `date` are set
- [ ] `summary` reads well on its own (it is the Google snippet)
- [ ] `draft: true` is deleted
- [ ] images referenced actually exist in `public/images/blog/`
- [ ] `npm run build` runs clean

---

## Where things live

| Path | What it is |
| --- | --- |
| `content/blog/*.md` | your posts — the only files you edit to publish |
| `content/blog/_TEMPLATE.md` | the template, with every option documented |
| `public/images/blog/` | post images |
| `lib/blog.mjs` | markdown → post objects (front matter, TOC, highlighting, math) |
| `lib/render-post.mjs` | the article page markup and its SEO tags |
| `post.html` | the shell every article is rendered into |
| `blog.html` / `blog.js` | the index page with tag filter and search |
| `scripts/build-blog.mjs` | emits `/blog/<slug>/`, `sitemap.xml`, `rss.xml` |
