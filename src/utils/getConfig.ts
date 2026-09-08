import * as vscode from 'vscode';
import { ConfigName } from './Constant';
import { SwaggerToApiConfig } from '../types';

export const getConfig = async (): Promise<SwaggerToApiConfig | undefined> => {
    let configData: SwaggerToApiConfig | undefined;

    // 1. 优先处理 .cjs 文件
    const cjsFiles = await vscode.workspace.findFiles(`**/${ConfigName}.cjs`, '**/node_modules/**', 1);
    if (cjsFiles.length > 0) {
        const filePath = cjsFiles[0].fsPath;
        try {
            delete require.cache[require.resolve(filePath)];
            configData = require(filePath);
        } catch (error) {
            console.error(`加载 ${ConfigName}.cjs 失败:`, error);
        }
    }

    // 2. 处理 .js 文件
    if (!configData) {
        const jsFiles = await vscode.workspace.findFiles(`**/${ConfigName}.js`, '**/node_modules/**', 1);
        if (jsFiles.length > 0) {
            const filePath = jsFiles[0].fsPath;
            try {
                delete require.cache[require.resolve(filePath)];
                configData = require(filePath);
            } catch (error) {
                console.error(`加载 ${ConfigName}.js 失败:`, error);
            }
        }
    }

    // 3. 处理 .json 文件
    if (!configData) {
        const jsonFiles = await vscode.workspace.findFiles(`**/${ConfigName}.json`, '**/node_modules/**', 1);
        if (jsonFiles.length > 0) {
            try {
                const data = await vscode.workspace.fs.readFile(jsonFiles[0]);
                configData = JSON.parse(data.toString());
            } catch (error) {
                console.error(`解析 ${ConfigName}.json 失败:`, error);
            }
        }
    }

    return configData;
};

export default getConfig;
