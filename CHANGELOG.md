# Change Log

All info about changes

# Released

[2.1.1] - 2026-12-28

- 调整转换快捷键为 `ctrl+shift+alt+t` / `cmd+shift+alt+t`，避免冲突 VS Code 原生重开标签页快捷键；右键菜单与快捷键条件补充 `.json` 匹配，支持直接右键配置文件精准加载，批量转换展示逐项进度，生成模板或默认配置覆盖前增加弹窗确认。
- 统一并加固扩展与 CLI 的配置校验和读取：校验 API 目录名合法性、重名与空 `output` 路径，透出配置文件真实的语法/加载错误，对 ESM 项目的 `.js` 配置统一提示改名为 `.cjs` 或 `.json`，并按配置文件所在目录解析相对 `workspaceFolder`。
- 修复转换与模板问题：在线文档请求增加 30 秒超时和 JSON 响应校验；自定义 `hooks.onPrepareConfig` 不再覆盖默认 `baseUrl` 推断；`toJS` 模式自动生成 `index.js`；修复非 Axios 客户端（`fetch`）模板委托、`createFormData` 对 `FormData` 实例的处理、`baseURL` 转义及 `procedure-call.ejs` / `api.ejs` 类型生成问题。
- 升级 `axios` 至 `^1.23.0` 等依赖并完善单元测试与发布工作流校验（同步发布 CLI `0.1.3`）。

[2.1.0] - 2026-12-09

- 新增独立的 [`swagger-to-api-files-cli`](https://www.npmjs.com/package/swagger-to-api-files-cli)。无需安装 VS Code，即可在终端、CI 或 AI 开发流程中将 Swagger/OpenAPI 转换为 TypeScript API 客户端。CLI 与扩展共用转换逻辑和默认模板，单独安装，不随 VSIX 分发。
- VS Code 保留原有转换命令、右键菜单和快捷键。生成常规 Axios `Api.ts` 时，`index.ts` 随实际输出目录生成；正常重跑不覆盖已有入口。按路由拆分时，可直接导入生成的模块。
- 更新客户端默认请求地址：含 `/swagger/` 的在线文档仍沿用原规则；其他在线文档和本地文档会采用文档声明的服务地址，在线文档未声明时回退到文档地址的源站。依赖前端代理的项目重新生成后，请确认实际请求地址。
- 批量转换遇到缺少 `url` 和 `input` 的配置项时，会标明配置项名称并停止，不再静默跳过。

[2.0.3] - 2026-12-09

- 修复使用 Axios 1.22.0 的业务项目中，生成的 `http-client.ts` 无法通过类型检查的问题。保留 `Promise<T>` 返回类型和原有响应处理行为，并验证了 Axios 1.6.2 的兼容性。

[2.0.2] - 2026-09-08

- 修复接口方法返回类型问题：调整 `http-client.ejs` 模板中 `request` 方法返回类型为 `Promise<T>`，保持与修改前一致直接返回泛型类型，避免被包装为 `Promise<AxiosResponse<T>>`

[2.0.1] - 2026-09-08

- 修复离线 VSIX 安装后插件无法激活问题：调整 Vite 构建配置为全量内嵌打包依赖（`ssr.noExternal: true`），解决 `swagger-typescript-api` 间接依赖的 `typescript` 缺失导致的激活崩溃（`Cannot find module 'typescript'`）
- 优化右键菜单与快捷键触发匹配：更新 `when` 上下文条件，支持 `.cjs`、`.mjs` 等配置文件的右键菜单触发
- 扩展触发入口：新增文件资源管理器（`explorer/context`）侧边栏右键触发支持
- 优化配置文件查找机制：支持在工作区任意层级递归搜索 `swaggerToApiConfig` 配置文件
- 完善异常处理与交互提示：增加命令全局异常捕获，对未找到配置文件或 `swaggerUrls` 为空时提供明确的消息提示

[2.0.0] - 2026-09-07

- 项目架构重构升级为 TypeScript + Vite，支持打包压缩为单文件 CommonJS 产物，提升加载速度与分发规范
- 依赖版本升级：TypeScript 升级至 6.x，swagger-typescript-api 升级至 13.0.23 最新稳定版
- 转换接口时增加 VS Code 原生进度加载提示（`withProgress`），优化长时间转换时的交互体验
- 简化模板与请求泛型定义，移除 `this.request` 中多余的 `path` 泛型参数及 `HttpReturnType` 复杂计算，统一为纯单泛型 `this.request<T>`
- 完善打包自动化方案，构建时自动同步基础模板至根目录，解决独立离线分发（.vsix）与运行时模板读取问题

[1.2.5] - 2024-10-29

- 因vscode 1.94版本支持ESM， swagger-typescript-api 修改为插件

[1.2.4] - 2024-9-12

- 生成API修改为同步进行，修复批量转换失败问题

[1.2.3] - 2024-7-9

- 修复cjs工作区缓存问题

[1.2.2] - 2024-1-25

- 添加input，支持本地swagger json生成

[1.2.1] - 2024-1-4

- 解决get请求排除类型字段动态ID生成错误问题

[1.2.0] - 2023-11-17

- 添加自动生成配置文件功能
- 配置文件支持`cjs`,`js`,`json`格式

[1.1.0] - 2023-11-17

- 添加每个输出的option可以从json中配置

[1.0.0] - 2023-11-17

- 初始化项目，添加基础功能
