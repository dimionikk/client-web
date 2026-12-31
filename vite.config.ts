import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { htmlPartials } from './html-partials.js';
import { renderBlocking } from './render-blocking.js';

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [
    htmlPartials(resolve(import.meta.dirname, 'partials')),
    renderBlocking(['details.html']),
  ],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        details: 'details.html',
        about: 'about.html',
        admin: 'admin.html',
        adminEdit: 'admin-edit.html',
      },
    },
  },
  test: {
    environment: 'jsdom',
    pool: 'vmThreads',
  },
});
