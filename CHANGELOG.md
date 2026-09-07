# Change Log

All info about changes

# Released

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