import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const env = (
  globalThis as { process?: { env?: Record<string, string | undefined> } }
).process?.env;
const isVercel = env?.VERCEL === '1';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: isVercel ? '/' : '/Hi-Tree/',
});
