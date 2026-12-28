const { copyFileSync, cpSync, rmSync } = require('node:fs');
const { join } = require('node:path');

const cliDir = __dirname;
const root = join(cliDir, '..');
const distDir = join(cliDir, 'dist');
const licenseDest = join(cliDir, 'LICENSE.txt');

if (process.argv.includes('--clean')) {
    rmSync(distDir, { recursive: true, force: true });
    rmSync(licenseDest, { force: true });
} else {
    cpSync(join(root, 'src/transition/templates'), join(distDir, 'transition/templates'), { recursive: true });
    copyFileSync(join(root, 'LICENSE.txt'), licenseDest);
}
