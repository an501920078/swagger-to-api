import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { ConfigName } from './Constant';

export const configExtensions = ['.cjs', '.js', '.json'];

export function readConfig(filePath: string): unknown {
    const extension = extname(filePath);
    if (extension === '.json') {
        return JSON.parse(readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
    }
    if (extension === '.cjs' || extension === '.js') {
        const modulePath = require.resolve(filePath);
        delete require.cache[modulePath];
        return require(modulePath);
    }
    throw new Error(`${ConfigName} 仅支持 .cjs、.js 和 .json 配置文件`);
}
