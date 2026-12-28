const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const cliPath = path.resolve(__dirname, '../../cli/dist/cli.js');

function runCli(args, cwd) {
    return spawnSync(process.execPath, [cliPath, ...args], {
        cwd,
        encoding: 'utf8',
    });
}

function withTempDir(fn) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-cli-test-'));
    try {
        return fn(dir);
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

test('cli --help exits with 0 and prints usage', () => {
    withTempDir((dir) => {
        const result = runCli(['--help'], dir);
        assert.equal(result.status, 0);
        assert.match(result.stdout, /swagger-to-api/);
    });
});

test('cli fails with non-zero exit when config is missing', () => {
    withTempDir((dir) => {
        const result = runCli([], dir);
        assert.notEqual(result.status, 0);
        assert.match(result.stderr, /未找到 swaggerToApiConfig/);
    });
});

test('cli generates API from --config and rejects duplicate names', () => {
    withTempDir((dir) => {
        const specPath = path.join(dir, 'openapi.json');
        fs.writeFileSync(specPath, JSON.stringify({
            openapi: '3.0.0',
            info: { title: 'CLI Spec', version: '1.0.0' },
            paths: {
                '/api/ping': {
                    get: {
                        operationId: 'ping',
                        responses: { '200': { description: 'ok' } },
                    },
                },
            },
        }), 'utf8');

        const validConfig = path.join(dir, 'custom.json');
        fs.writeFileSync(validConfig, JSON.stringify({
            swaggerUrls: [{ name: 'cliApi', input: './openapi.json' }],
        }), 'utf8');

        const okResult = runCli(['--config', validConfig], dir);
        assert.equal(okResult.status, 0, okResult.stderr);
        assert.match(okResult.stdout, /转换完成（1 个 API）/);
        assert.equal(fs.existsSync(path.join(dir, 'src/api/cliApi/index.ts')), true);

        const dupConfig = path.join(dir, 'dup.json');
        fs.writeFileSync(dupConfig, JSON.stringify({
            swaggerUrls: [
                { name: 'Dup', input: './openapi.json' },
                { name: 'dup', input: './openapi.json' },
            ],
        }), 'utf8');

        const failResult = runCli(['--config', dupConfig], dir);
        assert.notEqual(failResult.status, 0);
        assert.match(failResult.stderr, /重复的 API 名称/);
    });
});
