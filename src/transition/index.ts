import { generateApi, type GenerateApiParams, type Hooks } from 'swagger-typescript-api';
import axios from 'axios';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { TransitionFolder } from '../utils/Constant';
import type { SwaggerToApiOption, SwaggerUrlItem } from '../types';

type SwaggerSpec = Extract<GenerateApiParams, { spec: unknown }>['spec'];

function mergeHooks(
    defaultOnPrepareConfig: NonNullable<Hooks['onPrepareConfig']>,
    baseHooks?: Partial<Hooks>,
    itemHooks?: Partial<Hooks>,
): Partial<Hooks> {
    const merged: Partial<Hooks> = {
        ...baseHooks,
        ...itemHooks,
    };
    const userOnPrepareConfig = itemHooks?.onPrepareConfig ?? baseHooks?.onPrepareConfig;
    merged.onPrepareConfig = <C extends Parameters<NonNullable<Hooks['onPrepareConfig']>>[0]>(
        configuration: C,
    ): C | undefined => {
        const prepared = defaultOnPrepareConfig(configuration) ?? configuration;
        return userOnPrepareConfig ? userOnPrepareConfig(prepared) : prepared;
    };
    return merged;
}

async function generateItem(item: SwaggerUrlItem, option: SwaggerToApiOption): Promise<void> {
    let source: { spec: SwaggerSpec } | { input: string };
    if (item.url) {
        const response = await axios.get<unknown>(item.url, { timeout: 30_000 });
        if (typeof response.data !== 'object' || response.data === null || Array.isArray(response.data)) {
            throw new Error('URL 返回的不是有效的 Swagger/OpenAPI JSON 文档，请确认地址直接返回 JSON 而不是 Swagger UI 页面');
        }
        source = { spec: response.data as SwaggerSpec };
    } else if (item.input) {
        source = { input: item.input };
    } else {
        throw new Error('请配置 url 或 input');
    }

    const defaultOnPrepareConfig: NonNullable<Hooks['onPrepareConfig']> = (configuration) => {
        if (item.url?.includes('/swagger/')) {
            configuration.apiConfig.baseUrl = item.url.split('/swagger/')[0];
        } else if (item.url && !configuration.apiConfig.baseUrl) {
            configuration.apiConfig.baseUrl = new URL(item.url).origin;
        }
        return configuration;
    };

    const hooks = mergeHooks(defaultOnPrepareConfig, option.baseOptions?.hooks, item.options?.hooks);

    const params: GenerateApiParams = {
        name: item.name,
        output: path.resolve(option.workspaceFolder, 'src/api', item.name),
        modular: true,
        templates: option.templatesPath,
        httpClientType: 'axios',
        generateRouteTypes: true,
        codeGenConstructs: ({ Keyword }) => ({
            Keyword: { ...Keyword, Object: 'any' },
        }),
        ...source,
        ...option.baseOptions,
        ...item.options,
        hooks,
    };
    if (typeof params.output === 'string') {
        if (params.output.trim().length === 0) {
            throw new Error('output 必须是非空路径或 false');
        }
        params.output = path.resolve(option.workspaceFolder, params.output);
    }
    if (params.templates) {
        params.templates = path.resolve(option.workspaceFolder, params.templates);
    }
    if ('input' in params && typeof params.input === 'string' && params.input.length > 0) {
        params.input = path.resolve(option.workspaceFolder, params.input);
        await fs.promises.access(params.input);
    }

    const { files, configuration } = await generateApi(params);
    // The conventional Axios entry only applies when an Api client was emitted.
    if (!params.output || params.httpClientType !== 'axios' || params.singleHttpClient
        || !files.some(({ fileName }) => fileName === 'Api')) {
        return;
    }

    const indexFileName = params.toJS ? 'index.js' : 'index.ts';
    const indexPath = path.join(params.output, indexFileName);
    const baseUrl = JSON.stringify(configuration.apiConfig.baseUrl ?? '');
    const content = `import { Api } from "./Api";
//import AddInterceptor from "../AxiosInterceptor"
const api = new Api({baseURL:${baseUrl}})
//AddInterceptor(api.instance)
export default api
`;
    try {
        await fs.promises.writeFile(indexPath, content, { flag: 'wx' });
    } catch (error) {
        if (!(error instanceof Error && 'code' in error && error.code === 'EEXIST')) {
            throw error;
        }
    }
}

export const swaggerToApi = async (option: SwaggerToApiOption): Promise<void> => {
    const total = option.swaggerUrls.length;
    for (const [index, item] of option.swaggerUrls.entries()) {
        option.onProgress?.({ current: index + 1, total, name: item.name });
        try {
            await generateItem(item, option);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            throw new Error(`[${item.name}] ${message}`, { cause: error });
        }
    }
};

export function getBundledTemplatesPath(): string {
    const packagedTemplates = path.join(__dirname, 'templates');
    return fs.existsSync(packagedTemplates)
        ? packagedTemplates
        : path.resolve(__dirname, '../src/transition/templates');
}

function hasCustomTemplatesDir(dir: string): boolean {
    const candidate = path.join(dir, TransitionFolder);
    return fs.statSync(candidate, { throwIfNoEntry: false })?.isDirectory() === true
        && fs.readdirSync(candidate).length > 0;
}

export function resolveTemplatesPath(workspaceFolder: string, fallbackWorkspaceFolder?: string): string {
    if (hasCustomTemplatesDir(workspaceFolder)) {
        return path.join(workspaceFolder, TransitionFolder);
    }
    if (fallbackWorkspaceFolder && path.resolve(fallbackWorkspaceFolder) !== path.resolve(workspaceFolder)
        && hasCustomTemplatesDir(fallbackWorkspaceFolder)) {
        return path.join(fallbackWorkspaceFolder, TransitionFolder);
    }
    return getBundledTemplatesPath();
}

export default { swaggerToApi, getBundledTemplatesPath, resolveTemplatesPath };
