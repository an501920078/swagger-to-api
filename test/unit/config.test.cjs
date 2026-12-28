const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { readConfig } = require('../../cli/dist/utils/readConfig.js');
const { validateConfig } = require('../../cli/dist/utils/validateConfig.js');

function withTempDir(fn) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-config-test-'));
    try {
        return fn(dir);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

test('readConfig supports .json (including BOM and uppercase extension)', () => {
    withTempDir((dir) => {
        const bomFile = path.join(dir, 'swaggerToApiConfig.json');
        fs.writeFileSync(bomFile, '\uFEFF{"swaggerUrls":[{"name":"Api","input":"./spec.json"}]}', 'utf8');
        assert.deepEqual(readConfig(bomFile), { swaggerUrls: [{ name: 'Api', input: './spec.json' }] });

        const upperFile = path.join(dir, 'swaggerToApiConfig.JSON');
        fs.writeFileSync(upperFile, '{"swaggerUrls":[{"name":"Upper","input":"./spec.json"}]}', 'utf8');
        assert.deepEqual(readConfig(upperFile), { swaggerUrls: [{ name: 'Upper', input: './spec.json' }] });
    });
});

test('readConfig supports .cjs/.js and invalidates require.cache', () => {
    withTempDir((dir) => {
        const cjsFile = path.join(dir, 'swaggerToApiConfig.cjs');
        fs.writeFileSync(cjsFile, 'module.exports = { version: 1 };', 'utf8');
        assert.deepEqual(readConfig(cjsFile), { version: 1 });

        fs.writeFileSync(cjsFile, 'module.exports = { version: 2 };', 'utf8');
        assert.deepEqual(readConfig(cjsFile), { version: 2 });

        const jsFile = path.join(dir, 'swaggerToApiConfig.js');
        fs.writeFileSync(jsFile, 'module.exports = { fromJs: true };', 'utf8');
        assert.deepEqual(readConfig(jsFile), { fromJs: true });
    });
});

test('readConfig reports errors for unsupported extensions and invalid JSON', () => {
    withTempDir((dir) => {
        const txtFile = path.join(dir, 'config.txt');
        fs.writeFileSync(txtFile, 'hello', 'utf8');
        assert.throws(() => readConfig(txtFile), /仅支持 \.cjs、\.js 和 \.json/);

        const badJson = path.join(dir, 'swaggerToApiConfig.json');
        fs.writeFileSync(badJson, '{ invalid json', 'utf8');
        assert.throws(() => readConfig(badJson), SyntaxError);
    });
});

test('readConfig gives clear guidance on ESM .js configs', () => {
    withTempDir((dir) => {
        fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}', 'utf8');
        const esmFile = path.join(dir, 'swaggerToApiConfig.js');
        fs.writeFileSync(esmFile, 'export default { swaggerUrls: [] };', 'utf8');
        try {
            const loaded = readConfig(esmFile);
            // Node 22+ may support require(esm) natively; either path is acceptable as long as it doesn't crash unexpectedly
            assert.ok(loaded);
        } catch (error) {
            assert.match(error.message, /\.cjs|\.json/);
        }
    });
});

test('validateConfig accepts valid configuration', () => {
    const valid = {
        workspaceFolder: '.',
        options: { modular: false },
        swaggerUrls: [
            { name: 'backend', input: './openapi.json' },
            { name: 'users', url: 'http://localhost:3000/swagger/v1/swagger.json', options: { toJS: false } },
        ],
    };
    assert.doesNotThrow(() => validateConfig(valid));
});

test('validateConfig rejects invalid structures and API names', () => {
    assert.throws(() => validateConfig(null), /非空数组/);
    assert.throws(() => validateConfig({ swaggerUrls: [] }), /非空数组/);
    assert.throws(() => validateConfig({ swaggerUrls: [{ name: 'a', input: './a.json' }], workspaceFolder: '  ' }), /workspaceFolder/);
    assert.throws(() => validateConfig({ swaggerUrls: [{ name: 'a', input: './a.json' }], options: [] }), /options 必须是对象/);

    for (const badName of ['', '  ', ' lead', 'trail ', 'a/b', 'a\\b', 'bad:name', 'dot.', 'CON', 'nul.txt', 'com1']) {
        assert.throws(
            () => validateConfig({ swaggerUrls: [{ name: badName, input: './a.json' }] }),
            /有效的目录名/,
            `Expected name ${JSON.stringify(badName)} to be rejected`,
        );
    }

    assert.throws(
        () => validateConfig({
            swaggerUrls: [
                { name: 'Orders', input: './a.json' },
                { name: 'orders', input: './b.json' },
            ],
        }),
        /重复的 API 名称/,
    );

    assert.throws(
        () => validateConfig({ swaggerUrls: [{ name: 'noSource' }] }),
        /请提供有效的 url 或 input/,
    );

    assert.throws(
        () => validateConfig({ swaggerUrls: [{ name: 'badUrl', url: '   ' }] }),
        /请提供有效的 url 或 input/,
    );

    assert.throws(
        () => validateConfig({ swaggerUrls: [{ name: 'badOpt', input: './a.json', options: 'invalid' }] }),
        /options 必须是对象/,
    );
});
