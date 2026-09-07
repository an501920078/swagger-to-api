import { generateApi } from 'swagger-typescript-api';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { TransitionFolder, ConfigName } from '../utils/Constant';
import { SwaggerToApiOption, SwaggerUrlItem } from '../types';

const resolveBuiltinTemplatesPath = (): string => {
    let p = path.resolve(__dirname, './templates');
    if (fs.existsSync(p)) return p;
    p = path.resolve(__dirname, '../src/transition/templates');
    if (fs.existsSync(p)) return p;
    return path.resolve(__dirname, '../transition/templates');
};

const resolveBuiltinConfigPath = (): string => {
    let p = path.resolve(__dirname, `./config/${ConfigName}.cjs`);
    if (fs.existsSync(p)) return p;
    p = path.resolve(__dirname, `./${ConfigName}.cjs`);
    if (fs.existsSync(p)) return p;
    p = path.resolve(__dirname, `../src/utils/${ConfigName}.cjs`);
    if (fs.existsSync(p)) return p;
    return path.resolve(__dirname, `../utils/${ConfigName}.cjs`);
};

export const swaggerToApi = async (option: SwaggerToApiOption): Promise<void> => {
    const toApi = async (item: SwaggerUrlItem) => {
        const objParams: Record<string, any> = {};
        if (item.url) {
            const instance = axios.create({ timeout: 30000 });
            const response = await instance.get(item.url);
            objParams.spec = response.data;
        }
        if (!item.url && item.input) {
            objParams.input = path.resolve(option.workspaceFolder, item.input);
        }

        if (!item.url && !item.input) {
            return;
        }

        const outputDir = path.resolve(option.workspaceFolder, `./src/api/${item.name}`);
        const baseUrl = item.url?.split('/swagger/')[0] ?? '';
        await generateApi({
            name: item.name,
            output: outputDir,
            modular: true,
            templates: option.templatesPath,
            httpClientType: "axios",
            generateRouteTypes: true,
            hooks: {
                onPrepareConfig: (currentConfiguration: any) => {
                    currentConfiguration.apiConfig.baseUrl = baseUrl;
                    return currentConfiguration;
                }
            },
            codeGenConstructs: () => ({
                Keyword: {
                    Number: "number",
                    String: "string",
                    Boolean: "boolean",
                    Any: "any",
                    Void: "void",
                    Unknown: "unknown",
                    Null: "null",
                    Undefined: "undefined",
                    Object: "any",
                    File: "File",
                    Date: "Date",
                    Type: "type",
                    Enum: "enum",
                    Interface: "interface",
                    Array: "Array",
                    Record: "Record",
                    Intersection: "&",
                    Union: "|",
                },
            }),
            ...objParams,
            ...(option.baseOptions ?? {}),
            ...(item.options ?? {})
        } as any);

        const indexPath = path.resolve(outputDir, 'index.ts');
        if (!fs.existsSync(indexPath)) {
            const content =
                `import { Api } from "./Api";\n` +
                `//import AddInterceptor from "../AxiosInterceptor"\n` +
                `const api = new Api({baseURL:"${baseUrl}"})\n` +
                `//AddInterceptor(api.instance)\n` +
                `export default api\n`;
            await fs.promises.writeFile(indexPath, content, 'utf8');
        }
    };

    if (Array.isArray(option.swaggerUrls)) {
        for (let i = 0; i < option.swaggerUrls.length; i++) {
            const item = option.swaggerUrls[i];
            try {
                await toApi(item);
            } catch (error: any) {
                const apiIdentifier = item.name || item.url || item.input || `项 #${i + 1}`;
                throw new Error(`[${apiIdentifier}] 转换失败: ${error?.message || error}`);
            }
        }
    }
};

export const copyTemplates = (targetPath: string): void => {
    const templatesPath = resolveBuiltinTemplatesPath();
    const targetFullPath = path.resolve(targetPath, `./${TransitionFolder}`);
    fs.mkdirSync(targetFullPath, { recursive: true });
    fs.cpSync(templatesPath, targetFullPath, { recursive: true });
};

export const copyConfigFile = (targetPath: string): void => {
    const configPath = resolveBuiltinConfigPath();
    fs.mkdirSync(targetPath, { recursive: true });
    const targetFullPath = path.resolve(targetPath, `./${ConfigName}.cjs`);
    fs.copyFileSync(configPath, targetFullPath);
};

export default { swaggerToApi, copyTemplates, copyConfigFile };
