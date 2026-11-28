---
# ── REQUIRED ────────────────────────────────────────────────────────
title: "The full title of the post"
date: 2026-01-01            # YYYY-MM-DD. Controls ordering and the timestamp.

# ── RECOMMENDED ─────────────────────────────────────────────────────
category: Engineering       # One word shown above the title. e.g. Case Study, Research, Architecture, Experiment
tags: [RAG, Agents]         # Filter chips on /blog.html. First tag is used if category is missing.
summary: "One or two sentences. Shown on the blog index, in Google results and in link previews."

# ── OPTIONAL ────────────────────────────────────────────────────────
cover: /images/blog/my-cover.png   # 1200×630 is ideal. Also used as the social share image.
coverAlt: "Describe the image"
updated: 2026-02-14         # Adds an "Updated …" line
featured: true              # Pins it to the top of the blog index
draft: true                 # Hidden from the built site. Delete this line to publish.
readingTime: 8              # Auto-calculated if omitted
---

Everything below the closing `---` is the post body, written in normal Markdown.

## Headings

`##` and `###` headings automatically appear in the sticky table of contents
on the left of the post, and each gets its own anchor link.

## Code

```python
from transformers import AutoModel

model = AutoModel.from_pretrained("bert-base-uncased")
```

Inline `code` works too.

## Images

Put image files in `public/images/blog/`, then reference them from the site root.
The alt text doubles as the caption:

![A caption rendered under the image](/images/blog/example.png)

## YouTube

Paste the URL on its own line and it becomes a responsive embed:

https://www.youtube.com/watch?v=dQw4w9WgXcQ

## Math

Inline math like $E = mc^2$ uses single dollar signs. Display math uses two:

$$
\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$

## Tables

| Model      | Size    | Latency |
| ---------- | ------- | ------- |
| YOLO11n    | 11.4 MB | 180 ms  |
| Pruned+Q8  | 2.5 MB  | 62 ms   |

## Quotes and callouts

> A blockquote renders as a pull quote. Good for the one line you want
> a reader to walk away with.

## Links

[External links](https://example.com) open in a new tab automatically.
[Internal ones](/blog/) do not.
