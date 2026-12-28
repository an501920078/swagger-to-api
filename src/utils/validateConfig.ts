import type { ValidatedSwaggerToApiConfig } from '../types';

const INVALID_NAME_CHARS = /[<>:"/\\|?*\x00-\x1f]/;
const WINDOWS_RESERVED_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0;
}

function isValidApiName(name: unknown): name is string {
    if (!isNonEmptyString(name) || name.trim() !== name) {
        return false;
    }
    if (INVALID_NAME_CHARS.test(name) || name.endsWith('.')) {
        return false;
    }
    const baseName = name.split('.')[0];
    return !WINDOWS_RESERVED_NAMES.test(baseName);
}

export function validateConfig(value: unknown): asserts value is ValidatedSwaggerToApiConfig {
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
        if (!isObject(item) || !isValidApiName(item.name)) {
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
