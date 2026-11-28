/* ═══════════════════════════════════════════════════════════════════
   npm run new:post -- "My post title"
   Creates content/blog/<date>-<slug>.md from the template, with the
   date and slug already filled in. Then just write and push.
   ═══════════════════════════════════════════════════════════════════ */

import fs from 'node:fs';
import path from 'node:path';
import { CONTENT_DIR, slugify } from '../lib/blog.mjs';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('\nUsage: npm run new:post -- "Your post title"\n');
  process.exit(1);
}

const slug = slugify(title);
const date = new Date().toISOString().slice(0, 10);
const file = path.join(CONTENT_DIR, `${date}-${slug}.md`);

if (fs.existsSync(file)) {
  console.error(`\n${path.relative(process.cwd(), file)} already exists.\n`);
  process.exit(1);
}

const template = `---
title: "${title.replace(/"/g, '\\"')}"
date: ${date}
category: Engineering
tags: [AI]
summary: "One or two sentences that show up on the blog index, in search results and in link previews."
cover: ""
draft: true
---

Open with the problem in plain language — what broke, what you were trying to
build, why the obvious approach did not work.

## The setup

Explain the context. Code blocks are syntax highlighted:

\`\`\`python
def hello():
    return "world"
\`\`\`

## What I tried

Images live in \`public/images/blog/\` and are referenced from the site root:

![Caption shows under the image](/images/blog/example.png)

## The result

> Pull out the one sentence a reader should remember.

---

Delete \`draft: true\` from the front matter when it is ready to publish.
`;

fs.mkdirSync(CONTENT_DIR, { recursive: true });
fs.writeFileSync(file, template, 'utf8');

console.log(`\nCreated content/blog/${date}-${slug}.md`);
console.log(`It will publish at /blog/${slug}/ once you remove \`draft: true\`.\n`);
