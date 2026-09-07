import { defineConfig } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { viteStaticCopy } from 'vite-plugin-static-copy';

const rootDir = typeof import.meta.dirname !== 'undefined'
  ? import.meta.dirname
  : path.dirname(fileURLToPath(import.meta.url));

const require = createRequire(import.meta.url);
const staPath = require.resolve('swagger-typescript-api');
const biomePath = require.resolve('@biomejs/wasm-nodejs', { paths: [path.dirname(staPath)] });
const wasmPath = path.resolve(path.dirname(biomePath), 'biome_wasm_bg.wasm');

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
        {
          src: wasmPath.replace(/\\/g, '/'),
          dest: '.',
          rename: { stripBase: true },
        },
      ],
    }),
  ],
});
