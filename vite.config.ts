import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { contentSecurityPolicy } from './csp-plugin.js';
import { htmlPartials } from './html-partials.js';
import { renderBlocking } from './render-blocking.js';
import { API_BASE_URL } from './src/config.js';

const DATA_MODULES =
  'catalog-query,collection,errors,form-data,form-values,format,guards,images,item-diff,paginate,parse,safe-url,selection,validators';
const STORAGE_MODULES = 'selection-store,storage';
const API_MODULES = 'delay,http-service,latest-request,load-state,mock-service,retry,retry-service';

export default defineConfig({
  base: '/client-web/lab20/',
  appType: 'mpa',
  plugins: [
    htmlPartials(resolve(import.meta.dirname, 'partials')),
    renderBlocking(['details.html']),
    contentSecurityPolicy(new URL(API_BASE_URL).origin),
  ],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        details: 'details.html',
        about: 'about.html',
        admin: 'admin.html',
        adminEdit: 'admin-edit.html',
        notFound: '404.html',
      },
    },
  },
  test: {
    environment: 'jsdom',
    pool: 'vmThreads',
    coverage: {
      include: ['src/**/*.ts'],
      exclude: ['src/types/**', 'src/data.ts', 'src/reviews-data.ts'],
      reporter: [['text', { skipFull: false, maxCols: 100 }], 'html'],
      thresholds: {
        [`src/{${DATA_MODULES}}.ts`]: { lines: 80 },
        [`src/{${STORAGE_MODULES}}.ts`]: { lines: 80 },
        [`src/{${API_MODULES}}.ts`]: { lines: 80 },
      },
    },
  },
});
