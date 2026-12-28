import * as vscode from 'vscode';

export interface WorkspaceFolderResult {
    workspaceFolderFsPath: string;
    workspaceFolderUri?: vscode.Uri;
}

export const getWorkspaceFolder = (targetUri?: vscode.Uri): WorkspaceFolderResult => {
    const candidateUri = targetUri ?? vscode.window.activeTextEditor?.document.uri;
    if (candidateUri) {
        const selectedWorkspaceFolder = vscode.workspace.getWorkspaceFolder(candidateUri);
        if (selectedWorkspaceFolder) {
            return {
                workspaceFolderFsPath: selectedWorkspaceFolder.uri.fsPath,
                workspaceFolderUri: selectedWorkspaceFolder.uri,
            };
        }
    }

    // 容错：如果当前未打开任何活跃文档，或目标不在工作区中，回退到打开的首个工作区
    const defaultWorkspace = vscode.workspace.workspaceFolders?.[0];
    if (defaultWorkspace) {
        return {
            workspaceFolderFsPath: defaultWorkspace.uri.fsPath,
            workspaceFolderUri: defaultWorkspace.uri,
        };
    }

    return { workspaceFolderFsPath: '', workspaceFolderUri: undefined };
};

export default getWorkspaceFolder;
