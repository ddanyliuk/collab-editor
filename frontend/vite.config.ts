/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Third arg '' loads all vars from .env, not just VITE_-prefixed ones
  // (BACKEND_URL stays server-side only and is never exposed to the client).
  const env = loadEnv(mode, process.cwd(), '');
  const backendUrl = env.BACKEND_URL ?? 'http://localhost:4000';
  const backendWsUrl = backendUrl.replace(/^http/, 'ws');

  return {
    plugins: [react()],
    server: {
      port: Number(env.DEV_SERVER_PORT ?? 5173),
      proxy: {
        '/api': backendUrl,
        '/uploads': backendUrl,
        '/ws': { target: backendWsUrl, ws: true },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/tests/setup.ts'],
    },
  };
});
