import * as fs from 'node:fs';
import * as path from 'node:path';
import { getBundledTemplatesPath } from '../transition';
import { ConfigName, TransitionFolder } from './Constant';

export interface CopyOptions {
    overwrite?: boolean;
}

export function getTemplatesTargetPath(targetPath: string): string {
    return path.resolve(targetPath, TransitionFolder);
}

export function getConfigTargetPath(targetPath: string): string {
    return path.resolve(targetPath, `${ConfigName}.cjs`);
}

function resolveDefaultConfigPath(): string {
    const candidates = [
        path.resolve(__dirname, `./config/${ConfigName}.cjs`),
        path.resolve(__dirname, `../src/utils/${ConfigName}.cjs`),
        path.resolve(__dirname, `../utils/${ConfigName}.cjs`),
    ];
    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
            return candidate;
        }
    }
    throw new Error(`未找到默认配置文件模板 ${ConfigName}.cjs`);
}

export const copyTemplates = (targetPath: string, options: CopyOptions = {}): void => {
    const overwrite = options.overwrite ?? false;
    const targetFullPath = getTemplatesTargetPath(targetPath);
    if (!overwrite && fs.existsSync(targetFullPath)) {
        throw new Error(`目标目录已存在：${targetFullPath}`);
    }
    fs.cpSync(getBundledTemplatesPath(), targetFullPath, {
        recursive: true,
        force: overwrite,
        errorOnExist: !overwrite,
    });
};

export const copyConfigFile = (targetPath: string, options: CopyOptions = {}): void => {
    const overwrite = options.overwrite ?? false;
    const configPath = resolveDefaultConfigPath();
    const targetFullPath = getConfigTargetPath(targetPath);
    fs.copyFileSync(configPath, targetFullPath, overwrite ? 0 : fs.constants.COPYFILE_EXCL);
};
