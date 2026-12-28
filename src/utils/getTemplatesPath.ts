import { resolveTemplatesPath } from '../transition';

export const getTemplatesPath = (workspaceFolder: string, fallbackWorkspaceFolder?: string): string => {
    return resolveTemplatesPath(workspaceFolder, fallbackWorkspaceFolder);
};

export default getTemplatesPath;
