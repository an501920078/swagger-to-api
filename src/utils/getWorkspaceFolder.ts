import * as vscode from 'vscode';
interface WorkspaceFolderResult {
    workspaceFolderFsPath: string;
    workspaceFolderUri?: vscode.Uri;
}

export const getWorkspaceFolder = (): WorkspaceFolderResult => {
    let workspaceFolderFsPath = '';
    let workspaceFolderUri: vscode.Uri | undefined;
    const editor = vscode.window.activeTextEditor;

    if (editor) {
        const currentDocumentUri = editor.document.uri;
        const selectedWorkspaceFolder = vscode.workspace.getWorkspaceFolder(currentDocumentUri);
        if (selectedWorkspaceFolder) {
            workspaceFolderUri = selectedWorkspaceFolder.uri;
            workspaceFolderFsPath = workspaceFolderUri.fsPath;
        }
    }

    // 容错：如果当前未打开任何活跃文档，或文档不在工作区中，回退到打开的首个工作区
    if (!workspaceFolderFsPath && vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
        const defaultWorkspace = vscode.workspace.workspaceFolders[0];
        workspaceFolderUri = defaultWorkspace.uri;
        workspaceFolderFsPath = defaultWorkspace.uri.fsPath;
    }

    return { workspaceFolderFsPath, workspaceFolderUri };
};

export default getWorkspaceFolder;
