#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { resolveTemplatesPath, swaggerToApi } from './transition';
import { ConfigName } from './utils/Constant';
import { configExtensions, readConfig } from './utils/readConfig';
import { validateConfig } from './utils/validateConfig';

async function main(): Promise<void> {
    const { values } = parseArgs({
        options: {
            config: { type: 'string', short: 'c' },
            help: { type: 'boolean', short: 'h' },
        },
    });
    if (values.help) {
        console.log('用法: swagger-to-api [--config <文件路径>]\n'
            + '不指定配置时，在当前目录按 .cjs、.js、.json 顺序查找 swaggerToApiConfig。');
        return;
    }

    const configPath = values.config === undefined
        ? configExtensions.map((extension) => resolve(ConfigName + extension)).find((file) => existsSync(file))
        : resolve(values.config);
    if (!configPath) {
        throw new Error('当前目录未找到 swaggerToApiConfig (.cjs / .js / .json)，也可通过 --config 指定');
    }

    const config = readConfig(configPath);
    validateConfig(config);
    const workspaceFolder = resolve(dirname(configPath), config.workspaceFolder ?? '.');
    const templatesPath = resolveTemplatesPath(workspaceFolder);

    await swaggerToApi({
        workspaceFolder,
        templatesPath,
        swaggerUrls: config.swaggerUrls,
        baseOptions: config.options,
    });
    console.log(`swagger-to-api 转换完成（${config.swaggerUrls.length} 个 API）`);
}

void main().catch((error: unknown) => {
    console.error(`swagger-to-api: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
});
