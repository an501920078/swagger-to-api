# swagger-to-api-files-cli

从 Swagger 2.0 / OpenAPI 3.0 文档生成 TypeScript API 客户端和类型。可在终端、CI 或 AI 开发流程中执行，无需安装 VS Code。

## 安装和首次生成

在**前端项目目录**执行。CLI 需要 Node.js 18.3 或更高版本；默认生成 Axios 客户端，如果项目已依赖 Axios，无需重复安装。

```sh
pnpm add -D swagger-to-api-files-cli --registry https://registry.npmjs.org
pnpm add axios
pnpm exec swagger-to-api --help
```

将后端导出的文档放到项目目录，例如 `openapi.json`，同级新建 `swaggerToApiConfig.json`：

```json
{
  "swaggerUrls": [
    { "name": "backend", "input": "./openapi.json" }
  ]
}
```

```sh
pnpm exec swagger-to-api
```

默认输出到 `src/api/backend/`。从实际生成的模块导入客户端和类型：如果生成常规 Axios `Api` 模块，CLI 会补一个 `index.ts`；如果接口分组生成了其他模块，例如 `Users.ts`，直接从对应模块导入，不要假定一定存在 `index.ts`。

## 使用 Swagger URL

用实际返回 **Swagger/OpenAPI JSON** 的文档地址替代 `input`，不要填 Swagger UI 网页地址。CLI 不会启动后端服务。

```json
{
  "swaggerUrls": [
    { "name": "backend", "url": "http://localhost:8080/v3/api-docs" }
  ]
}
```

同一份配置可以填写多个服务；建议每项只填 `input` 或 `url`，且各项的 `name` 不重复。两者都填时，`url` 优先。

## 配置文件、路径和模板

```text
swagger-to-api [--config <文件路径>]
swagger-to-api -h
```

- 不带参数时，只在当前目录依次查找 `swaggerToApiConfig.cjs`、`swaggerToApiConfig.js`、`swaggerToApiConfig.json`，不会递归搜索，也不会在找到的配置报错后自动回退。JS 配置使用 `module.exports`，ESM 项目推荐用 `.cjs` 或 `.json`。
- `-c` 是 `--config` 的简写。相对配置路径以执行命令的目录为准。
- 配置所在的目录是默认项目目录。`workspaceFolder` 可以覆盖它，相对值以**配置所在目录**为基准。各项的相对 `input` 及生成选项中的相对 `output`、`templates` 都以**项目目录**为基准。
- 默认优先使用项目目录下非空的 `swaggerToApiTemplates`，没有则用内置模板。生成选项按「默认值 → 顶层 `options` → 单服务 `options`」覆盖。
- 正常重跑会更新生成文件，已有 `index.ts` 不会被 CLI 的补写步骤覆盖。不要把手写逻辑放进生成目录；`options.cleanOutput: true` 会先清理对应输出目录。

例如 CLI 已安装在 `frontend` 时，从仓库根目录运行 `pnpm --dir frontend exec swagger-to-api -c ../configs/swaggerToApiConfig.json`。可用以下配置从后端目录读取文档，输出到前端目录：

```json
{
  "workspaceFolder": "../frontend",
  "swaggerUrls": [
    {
      "name": "billing",
      "input": "../backend/openapi.json",
      "options": { "output": "./src/api/billing" }
    }
  ]
}
```

## 接入业务项目和 AI

在前端项目的 `package.json` 中加入脚本：

```json
{
  "scripts": {
    "api:sync": "swagger-to-api"
  }
}
```

如果当前项目已经定义 `openapi:export` 脚本，并且它能导出配置中指定的文档，可以把 `api:sync` 改为 `pnpm run openapi:export && swagger-to-api`，让导出和生成一次完成。CI 也可以运行同一条命令。

下面的内容可以直接复制到业务项目的 `AGENTS.md`，或发给 AI：

> 当你修改后端接口的路径、方法、请求参数或响应结构时，先更新接口契约：运行项目已有的 OpenAPI 导出脚本，或确认已启动的服务提供了最新的 Swagger JSON。然后在前端项目目录运行 `pnpm run api:sync`。如果脚本已经包含导出步骤，只运行一次 `pnpm run api:sync` 即可。若生成失败，先修复配置、文档路径或服务，不要继续使用旧客户端。生成成功后，查看输出目录和实际导出的模块，更新前端调用；不要手改生成文件，也不要另写一份重复的接口类型。最后运行项目的 `pnpm run type-check`。如果项目尚未配置，先确认真实的 Swagger JSON URL 或导出路径，再按本手册建立配置和脚本，不要猜测地址。

## 常见问题

| 现象 | 检查方式 |
| --- | --- |
| 找不到配置 | 在配置所在目录执行，或传 `--config`；确认文件后缀和名称。 |
| `ENOENT` | 检查文档是否已导出，确认 `input` 是相对项目目录而不是命令执行目录。 |
| HTTP 404、连不上服务或文档解析失败 | 确认后端已运行、端口正确，URL 返回的是 Swagger/OpenAPI JSON，而不是 UI、登录页或错误页。 |
| 没有 `index.ts` | 查看生成的服务模块，按实际导出导入；分组客户端不一定有通用入口。 |
| 重跑后还有旧模块 | 默认不会清理整个输出目录。确认旧模块确实不再需要，再清理对应文件；不要对含手写代码的目录启用 `cleanOutput`。 |

CLI 成功时显示转换完成；配置或生成失败时返回非零退出码。多个服务按配置顺序生成，后面的服务失败不会回滚前面已经写入的文件。
