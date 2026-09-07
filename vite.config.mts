import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { viteStaticCopy } from 'vite-plugin-static-copy';

const rootDir = typeof import.meta.dirname !== 'undefined'
  ? import.meta.dirname
  : path.dirname(fileURLToPath(import.meta.url));

import fs from 'fs';

function ensureBaseTemplatesPlugin() {
  return {
    name: 'ensure-base-templates',
    buildStart() {
      const src = path.resolve(rootDir, 'node_modules/swagger-typescript-api/templates');
      const dest = path.resolve(rootDir, 'templates');
      if (fs.existsSync(src)) {
        fs.cpSync(src, dest, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  ssr: {
    noExternal: ['axios', 'swagger-typescript-api'],
  },
  build: {
    ssr: path.resolve(rootDir, 'src/extension.ts'),
    outDir: 'dist',
    target: 'node18',
    minify: true,
    sourcemap: true,
    rollupOptions: {
      external: ['vscode'],
      output: {
        entryFileNames: 'extension.js',
        format: 'cjs',
      },
    },
  },
  plugins: [
    ensureBaseTemplatesPlugin(),
    viteStaticCopy({
      environment: 'ssr',
      targets: [
        {
          src: 'src/transition/templates/*',
          dest: 'templates',
          rename: { stripBase: true },
        },
        {
          src: 'src/utils/swaggerToApiConfig.cjs',
          dest: 'config',
          rename: { stripBase: true },
        },
      ],
    }),
  ],
});
