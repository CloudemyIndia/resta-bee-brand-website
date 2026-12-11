import { defineConfig } from 'astro/config';

const site = 'https://restabee.com';
const localTraceProxy = {
  '/cdn-cgi/trace': {
    target: site,
    changeOrigin: true,
  },
};

export default defineConfig({
  site,
  output: 'static',
  vite: {
    server: { proxy: localTraceProxy },
    preview: { proxy: localTraceProxy },
  },
});
