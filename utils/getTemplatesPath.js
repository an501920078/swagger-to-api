const vscode = require('vscode');
const { TransitionFolder } = require('./Constant');
const path = require('path');

const getTemplatesPath = async () => {
    let templatesPath = path.resolve(__dirname, '../transition/templates');
    const files = await vscode.workspace.findFiles(`${TransitionFolder}/**`, '**/node_modules/**', 1);
    if (files.length > 0) {
        const filePath = files[0].fsPath;
        const index = filePath.lastIndexOf(TransitionFolder);
        if (index !== -1) {
            templatesPath = filePath.slice(0, index + TransitionFolder.length);
        } else {
            templatesPath = path.dirname(filePath);
        }
    }
    return templatesPath;
};

module.exports = getTemplatesPath;