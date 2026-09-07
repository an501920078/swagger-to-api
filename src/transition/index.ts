import { generateApi } from 'swagger-typescript-api';
import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { TransitionFolder, ConfigName } from '../utils/Constant';

export const swaggerToApi = async (option: any = {}): Promise<void> => {
    const toApi = async (item: any) => {
        const objParams: any = {};
        if (item.url) {
            const instance = axios.create();
            const data = await instance.get(item.url);
            objParams.spec = data.data;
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
            codeGenConstructs: (_struct: any) => ({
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
        fs.access(indexPath, (err) => {
            if (!err) {
                console.error('myfile already exists');
                return;
            }
            const content =
                `import { Api } from "./Api";
//import AddInterceptor from "../AxiosInterceptor"
const api = new Api({baseURL:"${baseUrl}"})
//AddInterceptor(api.instance)
export default api`;
            fs.appendFile(indexPath, content, (err) => {
                if (err) throw err;
                console.log('The file has been saved!');
            });
        });
    };

    if (option.swaggerUrls) {
        for (let i = 0; i < option.swaggerUrls.length; i++) {
            await toApi(option.swaggerUrls[i]);
        }
    }
};

export const copyTemplates = (targetPath: string): void => {
    let templatesPath = path.resolve(__dirname, './templates');
    if (!fs.existsSync(templatesPath)) {
        templatesPath = path.resolve(__dirname, '../src/transition/templates');
    }
    if (!fs.existsSync(templatesPath)) {
        templatesPath = path.resolve(__dirname, '../transition/templates');
    }
    const targetFullPath = path.resolve(targetPath, `./${TransitionFolder}`);
    fs.cpSync(templatesPath, targetFullPath, { recursive: true });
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
