import { defineConfig } from 'vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { getPosts, getNeighbours, CONTENT_DIR } from './lib/blog.mjs';
import { renderPostPage } from './lib/render-post.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

const VIRTUAL_ID = 'virtual:blog-posts';
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`;

/**
 * Markdown blog plugin.
 *  - exposes post metadata to the client as `virtual:blog-posts`
 *  - serves /blog/<slug>/ in dev, rendered from content/blog/*.md
 *  - hot-reloads when a markdown file is added, edited or deleted
 */
function blogPlugin() {
  return {
    name: 'anish-blog',

    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
      return null;
    },

    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return null;
      const posts = getPosts().map(({ html, toc, ...meta }) => meta);
      return `export const posts = ${JSON.stringify(posts)};\nexport default posts;\n`;
    },

    configureServer(server) {
      // Rebuild the virtual module + reload the page on content changes.
      const onChange = (file) => {
        if (!file.replace(/\\/g, '/').includes('/content/blog/')) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.add(CONTENT_DIR);
      server.watcher.on('add', onChange);
      server.watcher.on('change', onChange);
      server.watcher.on('unlink', onChange);

      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0];
        const match = /^\/blog\/([A-Za-z0-9_-]+)\/?$/.exec(url);
        if (!match) return next();

        // Normalise to a trailing slash so relative URLs behave.
        if (!url.endsWith('/')) {
          res.statusCode = 301;
          res.setHeader('Location', `${url}/`);
          return res.end();
        }

        try {
          const posts = getPosts({ includeDrafts: true });
          const post = posts.find((p) => p.slug === match[1]);
          if (!post) return next();

          const shellPath = resolve(__dirname, 'post.html');
          const shell = fs.readFileSync(shellPath, 'utf8');
          const transformed = await server.transformIndexHtml(url, shell, req.originalUrl);
          const html = renderPostPage(
            transformed,
            post,
            getNeighbours(posts.filter((p) => !p.draft), post.slug)
          );

          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  root: '.',
  publicDir: 'public',
  plugins: [blogPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        blog: resolve(__dirname, 'blog.html'),
        post: resolve(__dirname, 'post.html'),
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
