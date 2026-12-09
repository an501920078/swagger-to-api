import * as vscode from 'vscode';
import * as path from 'path';
import { TransitionFolder } from './Constant';
import { getBundledTemplatesPath } from '../transition';

export const getTemplatesPath = async (): Promise<string> => {
    let templatesPath = getBundledTemplatesPath();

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

export default getTemplatesPath;
