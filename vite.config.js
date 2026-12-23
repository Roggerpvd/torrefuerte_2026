import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import seo from './vite.seo.js';

// En desarrollo y en «vite preview», /api se reenvía al servidor (npm run server)
const api = { '/api': { target: 'http://localhost:3001', changeOrigin: false } };

export default defineConfig({
  plugins: [react(), seo()],
  server: { host: true, port: 5173, open: false, proxy: api },
  preview: { proxy: api },
});
