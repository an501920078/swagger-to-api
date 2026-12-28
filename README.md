# swagger-to-api README

保留 VS Code 的手动转换方式，也可以使用独立 CLI 在终端、AI 开发流程或 CI 中生成 API。两个入口共用转换逻辑和默认模板。

## 独立 CLI：swagger-to-api-files-cli

如果想在终端、CI 或 AI 开发流程中自动生成 API，可在业务项目中单独安装 [`swagger-to-api-files-cli`](https://www.npmjs.com/package/swagger-to-api-files-cli)。它不包含在 VSIX 内，也不需要安装 VS Code。现有的 VS Code 右键转换方式可以继续使用。

先在业务项目中准备 `swaggerToApiConfig`，然后执行：

```sh
pnpm add -D swagger-to-api-files-cli --registry https://registry.npmjs.org
pnpm exec swagger-to-api
```

详细配置、示例和排错步骤见 [CLI 操作手册](https://github.com/an501920078/swagger-to-api/blob/main/cli/README.md)。

生成的客户端默认使用 Axios。如果前端项目还未声明运行依赖，请执行 `pnpm add axios`。

默认只在命令的当前目录按 `.cjs`、`.js`、`.json` 的顺序查找 `swaggerToApiConfig`。也可以在任意目录指定配置：

```sh
pnpm exec swagger-to-api --config ./frontend/swaggerToApiConfig.json
```

CLI 默认以配置文件所在目录为项目目录。若配置了 `workspaceFolder`，绝对路径直接使用，相对路径以配置文件所在目录为基准。相对 `input`、生成选项中的 `output` 和 `templates` 均以项目目录为基准；默认输出到 `src/api/<name>`，优先使用该项目下的 `swaggerToApiTemplates`。生成了常规 Axios `Api` 模块时会补齐 `index.ts`；如果生成的客户端按其他模块拆分，请直接导入相应模块。正常重跑不会覆盖已有 `index.ts`，但显式设置 `options.cleanOutput: true` 会清理生成目录。

最小配置（在项目目录准备后端导出的 `openapi.json`）：

```json
{
    "swaggerUrls": [
        { "name": "backend", "input": "./openapi.json" }
    ]
}
```

如果后端只能提供在线文档，将 `input` 换成 `url`。在业务项目的 `package.json` 中添加脚本：

```json
{
    "scripts": {
        "api:sync": "swagger-to-api"
    }
}
```

可在业务项目的 `AGENTS.md` 中约定：**修改后端接口后，先导出最新的 OpenAPI（或确认 Swagger URL 已提供最新文档），再运行 `pnpm run api:sync`。成功后才修改前端调用，最后执行 `pnpm run type-check`。不要手改生成文件。** 如果业务项目已提供导出脚本，可将 `api:sync` 改为 `pnpm run openapi:export && swagger-to-api`，让 AI 一次执行到底。CLI 失败会返回非零退出码，并注明出错的 API 或配置。

# 添加默认配置文件

* vscode命令行`Ctrl+Shift+P` => 输入选择 `添加swagger默认配置文件`，创建默认配置文件`swaggerToApiConfig.cjs`

* 或手动添加配置文件也可，支持`swaggerToApiConfig.json` `swaggerToApiConfig.js` 文件名称

* `js`以及`cjs`请使用commonjs规范!


# 配置文件说明

配置文件格式如下
```json
{
    "swaggerUrls": [
        {
            "name": "ORG",
            "input": "./swagger.json",
            "options": {}
        }
    ],
    "options": {}
}
```

* `swaggerUrls`: 必选字段.
* `name`: 添加API名称，保持唯一.
* `url`: swagger地址.
* `input`: swagger json文件本地相对路径.
* Swagger/OpenAPI 版本由输入文档本身决定，不需要在配置中指定。
* `options`: 会作为参数传入generateApi，覆盖默认参数. 单个item配置高于 整体优先级

* 完成配置后使用右键 `转换Swagger到API` 
* 快捷键 `ctrl+shift+alt+t`  or `cmd+shift+alt+t` 
* vscode命令行`Ctrl+Shift+P` => 输入选择 `转换Swagger到API`
* 任意指令完成API转换

# 高级功能

* 根目录下创建 `swaggerToApiTemplates` 文件夹 将对应模板文件放入其中
* 或vscode命令行`Ctrl+Shift+P` => 输入选择 `添加swagger转换模板`

* 详细模板文件参考[swagger-typescript-api](https://github.com/acacode/swagger-typescript-api)官方文档

* 创建后转换时会自动读取项目下模板文件进行转换


# 附加功能

* `workspaceFolder` 字段支持全路径输出转换路径
