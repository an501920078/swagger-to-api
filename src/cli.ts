#!/usr/bin/env node
import { existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { getBundledTemplatesPath, swaggerToApi } from './transition';
import type { SwaggerToApiConfig, SwaggerUrlItem } from './types';
import { ConfigName, TransitionFolder } from './utils/Constant';
import { configExtensions, readConfig } from './utils/readConfig';

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

function validateConfig(value: unknown): asserts value is SwaggerToApiConfig & { swaggerUrls: SwaggerUrlItem[] } {
    if (!isObject(value) || !Array.isArray(value.swaggerUrls) || value.swaggerUrls.length === 0) {
        throw new Error('配置中的 swaggerUrls 必须是非空数组');
    }
    if (value.workspaceFolder !== undefined && !isNonEmptyString(value.workspaceFolder)) {
        throw new Error('workspaceFolder 必须是非空路径');
    }
    if (value.options !== undefined && !isObject(value.options)) {
        throw new Error('options 必须是对象');
    }

    const names = new Set<string>();
    for (const [index, item] of (value.swaggerUrls as unknown[]).entries()) {
        if (!isObject(item) || !isNonEmptyString(item.name)
            || /[<>:"/\\|?*]/.test(item.name) || /[. ]$/.test(item.name)) {
            throw new Error(`swaggerUrls[${index}].name 必须是有效的目录名`);
        }
        const key = item.name.toLowerCase();
        if (names.has(key)) {
            throw new Error(`重复的 API 名称：${item.name}`);
        }
        names.add(key);

        if ((item.url !== undefined && !isNonEmptyString(item.url))
            || (item.input !== undefined && !isNonEmptyString(item.input))
            || (item.url === undefined && item.input === undefined)) {
            throw new Error(`[${item.name}] 请提供有效的 url 或 input`);
        }
        if (item.options !== undefined && !isObject(item.options)) {
            throw new Error(`[${item.name}] options 必须是对象`);
        }
    }
}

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
    const customTemplates = join(workspaceFolder, TransitionFolder);
    const hasCustomTemplates = statSync(customTemplates, { throwIfNoEntry: false })?.isDirectory()
        && readdirSync(customTemplates).length > 0;

    await swaggerToApi({
        workspaceFolder,
        templatesPath: hasCustomTemplates ? customTemplates : getBundledTemplatesPath(),
        swaggerUrls: config.swaggerUrls,
        baseOptions: config.options,
    });
    console.log(`swagger-to-api 转换完成（${config.swaggerUrls.length} 个 API）`);
}

void main().catch((error: unknown) => {
    console.error(`swagger-to-api: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
});
