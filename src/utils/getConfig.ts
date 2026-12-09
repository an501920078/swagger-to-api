import * as vscode from 'vscode';
import { ConfigName } from './Constant';
import type { SwaggerToApiConfig } from '../types';
import { configExtensions, readConfig } from './readConfig';

export const getConfig = async (): Promise<SwaggerToApiConfig | undefined> => {
    for (const extension of configExtensions) {
        const fileName = `${ConfigName}${extension}`;
        const [file] = await vscode.workspace.findFiles(`**/${fileName}`, '**/node_modules/**', 1);
        if (!file) {
            continue;
        }
        try {
            const config = readConfig(file.fsPath) as SwaggerToApiConfig | undefined;
            if (config) {
                return config;
            }
        } catch (error) {
            console.error(`加载 ${fileName} 失败:`, error);
        }
    }
};

export default getConfig;
