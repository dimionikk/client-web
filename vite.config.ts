import { defineConfig } from 'vite';
import { renderBlocking } from './render-blocking.js';

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [renderBlocking(['details.html'])],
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
});
