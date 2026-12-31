import { basename } from 'node:path';
import type { Plugin } from 'vite';

export function blockRendering(html: string): string {
  return html.replace('<script type="module"', '<script type="module" blocking="render"');
}

export function renderBlocking(pages: readonly string[]): Plugin {
  return {
    name: 'render-blocking',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, context) {
        return pages.includes(basename(context.filename)) ? blockRendering(html) : html;
      },
    },
  };
}
