/// <reference types="vitest/config" />
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootWorkspaceDir = path.resolve(__dirname, '..');

export default defineConfig(({ mode }) => {
  // Load root d:\sofa\.env.local ONLY on the build/dev server side.
  // STRICT SECURITY: Never pass SUPABASE_SECRET_KEY, DATABASE_URL, or ADMIN passwords into define!
  const rootEnv = loadEnv(mode, rootWorkspaceDir, '');

  const supabaseUrl =
    rootEnv.SUPABASE_URL || process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
  const supabasePublishableKey =
    rootEnv.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    'sb_publishable_placeholder';

  const rawApiBaseUrl = (rootEnv.VITE_API_BASE_URL || process.env.VITE_API_BASE_URL || '').trim();
  const isVercelBuild = Boolean(process.env.VERCEL);
  const isLocalhostApi = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(rawApiBaseUrl);
  const apiBaseUrl =
    !rawApiBaseUrl || (isVercelBuild && isLocalhostApi) ? '/api/v1' : rawApiBaseUrl;

  return {
    plugins: [react()],
    resolve: {
      dedupe: ['three', 'react', 'react-dom'],
    },
    define: {
      __APP_SUPABASE_URL__: JSON.stringify(supabaseUrl),
      __APP_SUPABASE_PUBLISHABLE_KEY__: JSON.stringify(supabasePublishableKey),
      __APP_API_BASE_URL__: JSON.stringify(apiBaseUrl),
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: `http://localhost:${rootEnv.PORT || 4000}`,
          changeOrigin: true,
        },
      },
    },
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 1100,
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
            'supabase-vendor': ['@supabase/supabase-js'],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.ts'],
    },
  };
});
