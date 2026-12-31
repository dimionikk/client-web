import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';

const INCLUDE = /<!--\s*include:\s*([\w-]+\.html)\s*-->/g;
const LINK = /<a\s[^>]*>/g;

export function readPartial(directory: string, name: string): string {
  return readFileSync(resolve(directory, name), 'utf-8').trim();
}

export function markCurrentPage(html: string, page: string): string {
  return html.replace(LINK, (link) =>
    link.includes(` href="%BASE_URL%${page}"`) ? link.replace(/>$/, ' aria-current="page">') : link,
  );
}

export function includePartials(
  html: string,
  page: string,
  load: (name: string) => string,
): string {
  return html.replace(INCLUDE, (_directive, name: string) => markCurrentPage(load(name), page));
}

export function htmlPartials(directory: string): Plugin {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        return includePartials(html, basename(context.filename), (name) =>
          readPartial(directory, name),
        );
      },
    },
    configureServer(server) {
      server.watcher.add(directory);
      server.watcher.on('change', (file) => {
        if (dirname(resolve(file)) === directory) {
          server.hot.send({ type: 'full-reload' });
        }
      });
    },
  };
}
