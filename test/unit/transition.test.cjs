const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const { getBundledTemplatesPath, swaggerToApi } = require('../../cli/dist/transition/index.js');

const apiPrefixedSpec = {
    openapi: '3.0.0',
    info: { title: 'Test API', version: '1.0.0' },
    servers: [{ url: 'https://api.example.com' }],
    paths: {
        '/api/pets': {
            get: {
                operationId: 'listPets',
                responses: {
                    '200': {
                        description: 'ok',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: { type: 'string' },
                                },
                            },
                        },
                    },
                },
            },
        },
    },
};

const groupedRouteSpec = {
    ...apiPrefixedSpec,
    paths: {
        '/pets': apiPrefixedSpec.paths['/api/pets'],
    },
};

function withTempDir(fn) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-transition-test-'));
    return Promise.resolve()
        .then(() => fn(dir))
        .finally(() => fs.rmSync(dir, { recursive: true, force: true }));
}

function withServer(handler, fn) {
    const server = http.createServer(handler);
    return new Promise((resolve, reject) => {
        server.listen(0, '127.0.0.1', () => {
            const addr = server.address();
            const baseUrl = `http://127.0.0.1:${addr.port}`;
            Promise.resolve()
                .then(() => fn(baseUrl))
                .then(resolve, reject)
                .finally(() => server.close());
        });
    });
}

test('generates Axios client from local OpenAPI 3.0, preserves index.ts, reports progress', async () => {
    await withTempDir(async (dir) => {
        const specPath = path.join(dir, 'openapi.json');
        fs.writeFileSync(specPath, JSON.stringify(apiPrefixedSpec), 'utf8');

        const progressEvents = [];
        await swaggerToApi({
            workspaceFolder: dir,
            templatesPath: getBundledTemplatesPath(),
            swaggerUrls: [{ name: 'petstore', input: './openapi.json' }],
            onProgress: (event) => progressEvents.push(event),
        });

        assert.deepEqual(progressEvents, [{ current: 1, total: 1, name: 'petstore' }]);

        const outputDir = path.join(dir, 'src/api/petstore');
        const indexPath = path.join(outputDir, 'index.ts');
        const apiPath = path.join(outputDir, 'Api.ts');
        const httpClientPath = path.join(outputDir, 'http-client.ts');

        assert.equal(fs.existsSync(apiPath), true);
        assert.equal(fs.existsSync(indexPath), true);
        assert.match(fs.readFileSync(indexPath, 'utf8'), /baseURL:"https:\/\/api\.example\.com"/);

        const httpClient = fs.readFileSync(httpClientPath, 'utf8');
        assert.match(httpClient, /input instanceof FormData/);
        assert.doesNotMatch(httpClient, /mergeRequestParams/);
        assert.doesNotMatch(httpClient, /HeadersDefaults/);

        // Re-running should not overwrite existing index.ts
        const sentinel = '// keep my custom entry\n';
        fs.writeFileSync(indexPath, sentinel, 'utf8');
        await swaggerToApi({
            workspaceFolder: dir,
            templatesPath: getBundledTemplatesPath(),
            swaggerUrls: [{ name: 'petstore', input: './openapi.json' }],
        });
        assert.equal(fs.readFileSync(indexPath, 'utf8'), sentinel);
    });
});

test('skips index.ts when routes are emitted under non-Api modules', async () => {
    await withTempDir(async (dir) => {
        const specPath = path.join(dir, 'openapi.json');
        fs.writeFileSync(specPath, JSON.stringify(groupedRouteSpec), 'utf8');

        await swaggerToApi({
            workspaceFolder: dir,
            templatesPath: getBundledTemplatesPath(),
            swaggerUrls: [{ name: 'modularPets', input: './openapi.json' }],
        });

        const outputDir = path.join(dir, 'src/api/modularPets');
        assert.equal(fs.existsSync(path.join(outputDir, 'Pets.ts')), true);
        assert.equal(fs.existsSync(path.join(outputDir, 'index.ts')), false);
    });
});

test('custom hooks do not override default baseUrl inference from URL', async () => {
    await withServer((req, res) => {
        if (req.url === '/swagger/v1/swagger.json') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ...apiPrefixedSpec, servers: [] }));
            return;
        }
        res.writeHead(404);
        res.end('not found');
    }, async (baseUrl) => {
        await withTempDir(async (dir) => {
            let capturedBaseUrl;
            await swaggerToApi({
                workspaceFolder: dir,
                templatesPath: getBundledTemplatesPath(),
                swaggerUrls: [{
                    name: 'svc',
                    url: `${baseUrl}/swagger/v1/swagger.json`,
                    options: {
                        hooks: {
                            onPrepareConfig: (configuration) => {
                                capturedBaseUrl = configuration.apiConfig.baseUrl;
                                return configuration;
                            },
                        },
                    },
                }],
            });
            assert.equal(capturedBaseUrl, baseUrl);
            const indexContent = fs.readFileSync(path.join(dir, 'src/api/svc/index.ts'), 'utf8');
            assert.match(indexContent, new RegExp(`baseURL:${JSON.stringify(baseUrl).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
        });
    });
});

test('URL returning HTML or HTTP 404 fails with contextual error message', async () => {
    await withServer((req, res) => {
        if (req.url === '/html') {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end('<html><body>Swagger UI</body></html>');
            return;
        }
        res.writeHead(404);
        res.end('not found');
    }, async (baseUrl) => {
        await withTempDir(async (dir) => {
            await assert.rejects(
                () => swaggerToApi({
                    workspaceFolder: dir,
                    templatesPath: getBundledTemplatesPath(),
                    swaggerUrls: [{ name: 'htmlApi', url: `${baseUrl}/html` }],
                }),
                /\[htmlApi\].*JSON/,
            );

            await assert.rejects(
                () => swaggerToApi({
                    workspaceFolder: dir,
                    templatesPath: getBundledTemplatesPath(),
                    swaggerUrls: [{ name: 'missingApi', url: `${baseUrl}/missing` }],
                }),
                /\[missingApi\]/,
            );
        });
    });
});

test('supports fetch httpClientType and toJS output', async () => {
    await withTempDir(async (dir) => {
        const specPath = path.join(dir, 'openapi.json');
        fs.writeFileSync(specPath, JSON.stringify(apiPrefixedSpec), 'utf8');

        await swaggerToApi({
            workspaceFolder: dir,
            templatesPath: getBundledTemplatesPath(),
            swaggerUrls: [{
                name: 'fetchApi',
                input: './openapi.json',
                options: { httpClientType: 'fetch' },
            }],
        });
        const fetchClient = fs.readFileSync(path.join(dir, 'src/api/fetchApi/http-client.ts'), 'utf8');
        assert.doesNotMatch(fetchClient, /from "axios"/);
        assert.match(fetchClient, /fetch\(/);
        assert.equal(fs.existsSync(path.join(dir, 'src/api/fetchApi/index.ts')), false);

        await swaggerToApi({
            workspaceFolder: dir,
            templatesPath: getBundledTemplatesPath(),
            swaggerUrls: [{
                name: 'jsApi',
                input: './openapi.json',
                options: { toJS: true },
            }],
        });
        assert.equal(fs.existsSync(path.join(dir, 'src/api/jsApi/index.js')), true);
        assert.equal(fs.existsSync(path.join(dir, 'src/api/jsApi/index.ts')), false);
    });
});

test('rejects empty or whitespace output before touching workspaceFolder', async () => {
    await withTempDir(async (dir) => {
        const specPath = path.join(dir, 'openapi.json');
        const sentinelPath = path.join(dir, 'keep.txt');
        fs.writeFileSync(specPath, JSON.stringify(apiPrefixedSpec), 'utf8');
        fs.writeFileSync(sentinelPath, 'do not delete', 'utf8');

        for (const badOutput of ['', '   ']) {
            await assert.rejects(
                () => swaggerToApi({
                    workspaceFolder: dir,
                    templatesPath: getBundledTemplatesPath(),
                    swaggerUrls: [{
                        name: 'emptyOut',
                        input: './openapi.json',
                        options: { output: badOutput, cleanOutput: true },
                    }],
                }),
                /output/,
            );
            assert.equal(fs.readFileSync(sentinelPath, 'utf8'), 'do not delete');
        }
    });
});
