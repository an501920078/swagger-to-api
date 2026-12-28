import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';

const rootDir = typeof import.meta.dirname !== 'undefined'
    ? import.meta.dirname
    : path.dirname(fileURLToPath(import.meta.url));

function ensureBaseTemplatesPlugin() {
    return {
        name: 'ensure-base-templates',
        buildStart() {
            const src = path.resolve(rootDir, 'node_modules/swagger-typescript-api/templates');
            const dest = path.resolve(rootDir, 'templates');
            if (fs.existsSync(src)) {
                fs.rmSync(dest, { recursive: true, force: true });
                fs.cpSync(src, dest, { recursive: true });
            }
        },
    };
}

export default defineConfig(({ mode }) => ({
    ssr: {
        noExternal: true,
    },
    build: {
        ssr: path.resolve(rootDir, 'src/extension.ts'),
        outDir: 'dist',
        target: 'node18',
        minify: true,
        sourcemap: mode === 'development',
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
}));
