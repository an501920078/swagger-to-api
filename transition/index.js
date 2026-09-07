const { generateApi } = require('swagger-typescript-api');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { TransitionFolder, ConfigName } = require('../utils/Constant');

const swaggerToApi = async (option = {}) => {
    const toApi = async (/** @type {{ swagger?: string; input?: string; url?: string; name: string; options?: object }} */ item) => {
        const objParams = {};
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
            httpClientType: "axios", // or "fetch"
            generateRouteTypes: true,
            hooks: {
                onPrepareConfig: (currentConfiguration) => {
                    currentConfiguration.apiConfig.baseUrl = baseUrl;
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
        });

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
            } catch (error) {
                const apiIdentifier = item.name || item.url || item.input || `项 #${i + 1}`;
                throw new Error(`[${apiIdentifier}] 转换失败: ${error.message || error}`);
            }
        }
    }
};

const copyTemplates = (/** @type {string} */targetPath) => {
    const templatesPath = path.resolve(__dirname, './templates');
    const targetFullPath = path.resolve(targetPath, `./${TransitionFolder}`);
    fs.mkdirSync(targetFullPath, { recursive: true });
    fs.cpSync(templatesPath, targetFullPath, { recursive: true });
};

const copyConfigFile = (/** @type {string} */targetPath) => {
    const configPath = path.resolve(__dirname, `../utils/${ConfigName}.cjs`);
    fs.mkdirSync(targetPath, { recursive: true });
    const targetFullPath = path.resolve(targetPath, `./${ConfigName}.cjs`);
    fs.copyFileSync(configPath, targetFullPath);
};

module.exports = { swaggerToApi, copyTemplates, copyConfigFile };