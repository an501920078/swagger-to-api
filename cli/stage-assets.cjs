const { copyFileSync, cpSync } = require('node:fs');
const { join } = require('node:path');

const root = join(__dirname, '..');
cpSync(join(root, 'src/transition/templates'), join(__dirname, 'dist/transition/templates'), { recursive: true });
copyFileSync(join(root, 'LICENSE.txt'), join(__dirname, 'dist/LICENSE.txt'));
