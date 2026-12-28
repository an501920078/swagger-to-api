import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { ConfigName } from './Constant';

export const configExtensions = ['.cjs', '.js', '.json'];

export function readConfig(filePath: string): unknown {
    const extension = extname(filePath).toLowerCase();
    if (extension === '.json') {
        return JSON.parse(readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
    }
    if (extension === '.cjs' || extension === '.js') {
        const modulePath = require.resolve(filePath);
        delete require.cache[modulePath];
        try {
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            return require(modulePath);
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ERR_REQUIRE_ESM') {
                throw new Error('配置文件无法通过 CommonJS 加载（当前项目可能启用了 ESM），请将配置文件改名为 .cjs 或 .json', { cause: error });
            }
            throw error;
        }
    }
    throw new Error(`${ConfigName} 仅支持 .cjs、.js 和 .json 配置文件`);
}
