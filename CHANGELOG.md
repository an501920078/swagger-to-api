# Change Log

All info about changes

# Released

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
