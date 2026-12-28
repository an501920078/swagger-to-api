import * as fs from 'node:fs';
import * as path from 'node:path';
import * as vscode from 'vscode';
import { swaggerToApi } from './transition';
import { getConfig } from './utils/getConfig';
import { getTemplatesPath } from './utils/getTemplatesPath';
import { getWorkspaceFolder } from './utils/getWorkspaceFolder';
import {
    copyConfigFile,
    copyTemplates,
    getConfigTargetPath,
    getTemplatesTargetPath,
} from './utils/scaffold';
import { validateConfig } from './utils/validateConfig';

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

async function confirmOverwrite(targetPath: string, label: string): Promise<boolean> {
    if (!fs.existsSync(targetPath)) {
        return true;
    }
    const choice = await vscode.window.showWarningMessage(
        `${label}已存在（${targetPath}），是否覆盖？`,
        { modal: true },
        '覆盖',
    );
    return choice === '覆盖';
}

export function activate(context: vscode.ExtensionContext) {
    const transitionCommand = vscode.commands.registerCommand('swagger-to-api.transition', async (uri?: vscode.Uri) => {
        try {
            const { workspaceFolderFsPath, workspaceFolderUri } = getWorkspaceFolder(uri);
            const found = await getConfig({ workspaceFolderUri, targetUri: uri });
            if (!found) {
                vscode.window.showErrorMessage('未找到 swaggerToApiConfig 配置文件 (.cjs / .js / .json)');
                return;
            }
            validateConfig(found.config);

            const workspaceFolder = path.resolve(path.dirname(found.configPath), found.config.workspaceFolder ?? '.');
            const templatesPath = getTemplatesPath(workspaceFolder, workspaceFolderFsPath || undefined);
            const option = {
                workspaceFolder,
                templatesPath,
                swaggerUrls: found.config.swaggerUrls,
                baseOptions: found.config.options,
            };

            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'swagger-to-api: 正在转换 API...',
                cancellable: false,
            }, async (progress) => {
                await swaggerToApi({
                    ...option,
                    onProgress: ({ current, total, name }) => {
                        progress.report({ message: `(${current}/${total}) ${name}` });
                    },
                });
            });
            vscode.window.showInformationMessage('swagger-to-api 转换完成');
        } catch (error) {
            vscode.window.showErrorMessage(getErrorMessage(error));
        }
    });

    const addTemplatesCommand = vscode.commands.registerCommand('swagger-to-api.addtemplates', async (uri?: vscode.Uri) => {
        const workspaceFolder = getWorkspaceFolder(uri).workspaceFolderFsPath;
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('获取当前工作区失败');
            return;
        }
        try {
            const targetPath = getTemplatesTargetPath(workspaceFolder);
            const exists = fs.existsSync(targetPath);
            if (!(await confirmOverwrite(targetPath, 'templates 目录'))) {
                return;
            }
            copyTemplates(workspaceFolder, { overwrite: exists });
            vscode.window.showInformationMessage('templates 已复制到当前根目录');
        } catch (error) {
            vscode.window.showErrorMessage(getErrorMessage(error));
        }
    });

    const addConfigCommand = vscode.commands.registerCommand('swagger-to-api.addconfig', async (uri?: vscode.Uri) => {
        const workspaceFolder = getWorkspaceFolder(uri).workspaceFolderFsPath;
        if (!workspaceFolder) {
            vscode.window.showErrorMessage('获取当前工作区失败');
            return;
        }
        try {
            const targetPath = getConfigTargetPath(workspaceFolder);
            const exists = fs.existsSync(targetPath);
            if (!(await confirmOverwrite(targetPath, '默认配置文件'))) {
                return;
            }
            copyConfigFile(workspaceFolder, { overwrite: exists });
            vscode.window.showInformationMessage('config 已生成默认模板');
        } catch (error) {
            vscode.window.showErrorMessage(getErrorMessage(error));
        }
    });

    context.subscriptions.push(transitionCommand, addTemplatesCommand, addConfigCommand);
}

export function deactivate() {}

export { swaggerToApi, copyTemplates, copyConfigFile };
