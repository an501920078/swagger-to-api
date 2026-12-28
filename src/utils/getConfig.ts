import * as path from 'node:path';
import * as vscode from 'vscode';
import { ConfigName } from './Constant';
import { configExtensions, readConfig } from './readConfig';

export interface LoadedConfigResult {
    config: unknown;
    configPath: string;
}

export interface GetConfigOptions {
    workspaceFolderUri?: vscode.Uri;
    targetUri?: vscode.Uri;
}

const configFileNames = new Set(configExtensions.map((extension) => `${ConfigName}${extension}`.toLowerCase()));

function loadConfigFile(filePath: string): LoadedConfigResult {
    try {
        return {
            config: readConfig(filePath),
            configPath: filePath,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        throw new Error(`加载配置文件 ${filePath} 失败: ${message}`, { cause: error });
    }
}

export const getConfig = async (options: GetConfigOptions = {}): Promise<LoadedConfigResult | undefined> => {
    const targetPath = options.targetUri?.fsPath;
    if (targetPath && configFileNames.has(path.basename(targetPath).toLowerCase())) {
        return loadConfigFile(targetPath);
    }

    for (const extension of configExtensions) {
        const fileName = `${ConfigName}${extension}`;
        const pattern = options.workspaceFolderUri
            ? new vscode.RelativePattern(options.workspaceFolderUri, `**/${fileName}`)
            : `**/${fileName}`;
        const [file] = await vscode.workspace.findFiles(pattern, '**/node_modules/**', 1);
        if (!file) {
            continue;
        }
        return loadConfigFile(file.fsPath);
    }

    return undefined;
};

export default getConfig;
