# Swagger 转换 CLI 开发计划

## 代码分析

- 转换入口在 [src/transition/index.ts](./src/transition/index.ts)，不依赖 VS Code，已有 URL、本地文件、EJS 模板和选项覆盖机制。
- [src/extension.ts](./src/extension.ts) 负责编辑器命令和通知；现有配置和模板发现通过 VS Code 工作区 API 实现，不能供独立命令直接调用。
- 转换结束时用回调创建 API 入口，调用方可能在文件落盘前就收到成功结果。默认入口也假定一定存在名为 `Api` 的客户端模块。
- 根 [package.json](./package.json) 是 VS Code 扩展的发布清单。CLI 应独立安装，不改变扩展 ID、构建入口、菜单或快捷键。

## 实施步骤

- [x] 共享配置文件读取、默认模板定位及生成逻辑，保留原有插件工作区查找和手动转换入口。
- [x] 收紧生成参数类型，等待所有输出落盘，透传错误；已有的手写 `index.ts` 不因正常重跑而被覆盖。
- [x] 新增无 VS Code 依赖的 CLI，支持当前目录发现配置及 `--config`，通过退出码报告结果。配置文件所在目录作为默认项目目录，可用 `workspaceFolder` 覆盖。
- [x] 在同一仓库添加独立 npm 包和本地打包命令，打包默认模板，保留扩展的现有发布方式；本次不发布到公共 registry。
- [x] 补充业务项目与 AI 的接入说明；通过 `pnpm run type-check` 和真实 CLI 冒烟验证本地输入、URL、自定义配置、重复执行、失败退出及独立安装。

## 验收结果

- `pnpm run type-check` 和 `pnpm run lint` 均通过；未运行扩展 build 作为检查。
- 在独立前端目录安装 `pnpm run pack:cli` 生成的 npm 包，验证 `pnpm exec swagger-to-api`、本地 OpenAPI 3.0、URL、指定 CommonJS 配置、相对项目目录、自定义模板和输出路径。缺失配置、缺失输入及 HTTP 404 均返回非零退出码；重复运行保留已有入口文件。
- 用模拟 VS Code 宿主触发原有三个命令。Swagger 2.0 示例的手动转换与已安装 CLI 的输出逐文件一致，生成的客户端也通过了独立前端项目的 TypeScript 检查。未运行真实 VS Code 桌面宿主。

## 暂不纳入

不增加 MCP、文件监听或后端启动逻辑。后端导出 Swagger/OpenAPI 的命令由各业务项目自行编排，CLI 专注生成 API。
