const vscode = require('vscode');
const getWorkspaceFolder = () => {
    let workspaceFolder=''
    const editor = vscode.window.activeTextEditor;
    if (editor) {
        const currentDocumentUri = editor.document.uri;
        const selectedWorkspaceFolder = vscode.workspace.getWorkspaceFolder(currentDocumentUri)
        if (selectedWorkspaceFolder) {
            workspaceFolder = selectedWorkspaceFolder.uri.fsPath
        }
    }
    return workspaceFolder
}

module.exports = getWorkspaceFolder;