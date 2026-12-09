import { generateApi, type GenerateApiParams } from 'swagger-typescript-api';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { TransitionFolder, ConfigName } from '../utils/Constant';
import type { SwaggerToApiOption, SwaggerUrlItem } from '../types';

type SwaggerSpec = Extract<GenerateApiParams, { spec: unknown }>['spec'];

async function generateItem(item: SwaggerUrlItem, option: SwaggerToApiOption): Promise<void> {
    let source: { spec: SwaggerSpec } | { input: string };
    if (item.url) {
        source = { spec: (await axios.get<SwaggerSpec>(item.url)).data };
    } else if (item.input) {
        source = { input: item.input };
    } else {
        throw new Error('请配置 url 或 input');
    }

    const params: GenerateApiParams = {
        name: item.name,
        output: path.resolve(option.workspaceFolder, 'src/api', item.name),
        modular: true,
        templates: option.templatesPath,
        httpClientType: 'axios',
        generateRouteTypes: true,
        hooks: {
            onPrepareConfig: (configuration) => {
                if (item.url?.includes('/swagger/')) {
                    configuration.apiConfig.baseUrl = item.url.split('/swagger/')[0];
                } else if (item.url && !configuration.apiConfig.baseUrl) {
                    configuration.apiConfig.baseUrl = new URL(item.url).origin;
                }
                return configuration;
            },
        },
        codeGenConstructs: ({ Keyword }) => ({
            Keyword: { ...Keyword, Object: 'any' },
        }),
        ...source,
        ...option.baseOptions,
        ...item.options,
    };
    if (typeof params.output === 'string') {
        params.output = path.resolve(option.workspaceFolder, params.output);
    }
    if (params.templates) {
        params.templates = path.resolve(option.workspaceFolder, params.templates);
    }
    if ('input' in params) {
        params.input = path.resolve(option.workspaceFolder, params.input);
        await fs.promises.access(params.input);
    }

    const { files, configuration } = await generateApi(params);
    // The conventional Axios entry only applies when an Api client was emitted.
    if (!params.output || params.httpClientType !== 'axios' || params.singleHttpClient
        || !files.some(({ fileName }) => fileName === 'Api')) {
        return;
    }

    const indexPath = path.join(params.output, 'index.ts');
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
    for (const item of option.swaggerUrls) {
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

export const copyTemplates = (targetPath: string): void => {
    const targetFullPath = path.resolve(targetPath, `./${TransitionFolder}`);
    fs.cpSync(getBundledTemplatesPath(), targetFullPath, { recursive: true });
};

export const copyConfigFile = (targetPath: string): void => {
    let configPath = path.resolve(__dirname, `./config/${ConfigName}.cjs`);
    if (!fs.existsSync(configPath)) {
        configPath = path.resolve(__dirname, `../src/utils/${ConfigName}.cjs`);
    }
    if (!fs.existsSync(configPath)) {
        configPath = path.resolve(__dirname, `../utils/${ConfigName}.cjs`);
    }
    const targetFullPath = path.resolve(targetPath, `./${ConfigName}.cjs`);
    fs.copyFileSync(configPath, targetFullPath);
};

export default { swaggerToApi, copyTemplates, copyConfigFile };
