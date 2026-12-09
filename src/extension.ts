import * as vscode from 'vscode';
import { swaggerToApi, copyTemplates, copyConfigFile } from './transition';
import { getWorkspaceFolder } from './utils/getWorkspaceFolder';
import { getConfig } from './utils/getConfig';
import { getTemplatesPath } from './utils/getTemplatesPath';

export function activate(context: vscode.ExtensionContext) {
	console.log('Congratulations, your extension "swagger-to-api" is now active!');

	const transitionCommand = vscode.commands.registerCommand('swagger-to-api.transition', async () => {
		try {
			const [configData, templatesPath] = await Promise.all([getConfig(), getTemplatesPath()]);
			if (!configData) {
				vscode.window.showErrorMessage('未找到 swaggerToApiConfig 配置文件 (.cjs / .js / .json)');
				return;
			}
			if (!configData.swaggerUrls || configData.swaggerUrls.length === 0) {
				vscode.window.showWarningMessage('swaggerToApiConfig 配置文件中的 swaggerUrls 为空');
				return;
			}
			const option = {
				workspaceFolder: configData?.workspaceFolder ?? getWorkspaceFolder()?.workspaceFolderFsPath,
				templatesPath: templatesPath,
				swaggerUrls: configData?.swaggerUrls ?? [],
				baseOptions: configData?.options,
			};
			if (option.workspaceFolder) {
				await vscode.window.withProgress({
					location: vscode.ProgressLocation.Notification,
					title: 'swagger-to-api: 正在转换 API...',
					cancellable: false,
				}, async () => {
					await swaggerToApi(option);
				});
				vscode.window.showInformationMessage('swagger-to-api 转换完成');
			} else {
				vscode.window.showErrorMessage('获取当前工作区失败');
			}
		} catch (error) {
			vscode.window.showErrorMessage(error instanceof Error ? error.message : String(error));
		}
	});

	const addTemplatesCommand = vscode.commands.registerCommand('swagger-to-api.addtemplates', async () => {
		const workspaceFolder = getWorkspaceFolder()?.workspaceFolderFsPath;
		if (workspaceFolder) {
			try {
				copyTemplates(workspaceFolder);
				vscode.window.showInformationMessage('templates 已复制到当前根目录');
			} catch (error) {
				vscode.window.showErrorMessage(String(error));
			}
		} else {
			vscode.window.showErrorMessage('获取当前工作区失败');
		}
	});

	const addConfigCommand = vscode.commands.registerCommand('swagger-to-api.addconfig', async () => {
		const workspaceFolder = getWorkspaceFolder()?.workspaceFolderFsPath;
		if (workspaceFolder) {
			try {
				copyConfigFile(workspaceFolder);
				vscode.window.showInformationMessage('config 已生成默认模板');
			} catch (error) {
				vscode.window.showErrorMessage(String(error));
			}
		} else {
			vscode.window.showErrorMessage('获取当前工作区失败');
		}
	});

	context.subscriptions.push(transitionCommand, addTemplatesCommand, addConfigCommand);
}

export function deactivate() {}

export { swaggerToApi, copyTemplates, copyConfigFile };
