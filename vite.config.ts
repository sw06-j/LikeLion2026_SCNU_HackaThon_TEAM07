import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // 프론트에서 fetch('/api/...') 하면 백엔드(server/, 4000번 포트)로 전달
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
