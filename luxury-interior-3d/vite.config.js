import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
// relative base: the build can be dropped on any static host or sub-path
export default defineConfig({ base: './', plugins: [tailwindcss()], build: { target: 'es2022', chunkSizeWarningLimit: 1200 } });
