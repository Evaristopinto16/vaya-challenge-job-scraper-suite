import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/jobs': 'http://localhost:3000',
      '/stats': 'http://localhost:3000',
      '/health': 'http://localhost:3000',
      '/users': 'http://localhost:3000',
      '/geo': 'http://localhost:3000',          // ← NOVO
      '/recommendations': 'http://localhost:3000',
       '/cities': 'http://localhost:3000',
    },
  },
});