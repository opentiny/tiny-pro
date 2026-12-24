---
title: "总览"
---

# 总览

 **TinyPro of Vue** 是基于 [TinyVue](https://opentiny.design/tiny-vue) 的企业级中后台方案。脚手架 `@opentiny/tiny-toolkit-pro` 通过 TinyCLI 初始化项目，生成前后端分离的代码。在线体验：[https://opentiny.github.io/tiny-pro](https://opentiny.github.io/tiny-pro)。各版本改了什么，见 [更新日志](./changelog)。

本文假定你已经了解 [Vue 3](https://cn.vuejs.org/) 和 [TinyCLI](https://opentiny.design/tiny-cli/docs/use-install)。

## 能做什么

- 可以只启动前端。菜单和演示数据由 Mock 服务提供，不需要 MySQL 和 Redis
- 服务端可选 Nest.js 或 Spring Boot，也可以先不生成服务端
- 角色、用户、菜单、按钮权限由后台维护，侧边栏按角色下发
- 构建工具可选 Vite、Webpack、Rspack、Farm，默认 Vite
- 页签、国际化、主题切换
- 按需集成低代码设计器、TinyRobot 智能助手、TinyEditor 富文本编辑器

## 准备工作

安装 Node.js `20.19` 及以上，或 `22.12` 及以上，并安装 TinyCLI：

```bash
npm install @opentiny/cli -g
tiny -v
```

集成 Nest.js 或 Spring Boot 并连接真实数据库时，还需要 MySQL 8 和 Redis。Spring Boot 另外需要 JDK 17 和 Maven 3.9+。只体验前端时可以先不安装这些。

## 初始化

```bash
tiny init pro
```

按提示填写。下面是直接回车时会用到的默认值。星号只是命令行里的提示符，数据库名称没有默认值，需要自己输入：

```text
? 请输入项目名称： tiny-pro
? 请输入项目描述： 基于TinyPro套件创建的中后台系统
* 请选择您希望使用的客户端技术栈： vue
* 请选择是否集成服务端（Nest.js / SpringBoot），默认仅生成前端项目： 仅生成前端项目
* 是否集成低代码设计器： 否，暂不集成
* 请选择你想要的构建工具:  Vite
* 请选择需要额外集成的功能（可多选）:
```

服务端选项：

- 仅生成前端项目（默认）
- 集成 Nest.js 服务端
- 集成 SpringBoot 服务端

选择了服务端之后，才会继续询问是否已经准备好数据库，以及 Redis、MySQL 的地址。选择「暂不配置服务端」不会生成后端目录，需要后端时请重新初始化并完成配置。

生成 Spring Boot 项目时，脚手架会把填写的数据库和 Redis 配置作为具体值写入 `springboot/src/main/resources/application-local.properties`。之后更换连接信息要直接修改该文件，仅设置 `MYSQL_*` 或 `REDIS_*` 环境变量不会覆盖这些生成值。

额外功能可以多选：

- TinyRobot 智能助手（AI 对话）。选中后会执行 `npx @opentiny/tiny-robot-cli add chat`，并把组件挂到默认布局。需要在 `web/.env` 中填写 `VITE_ALIYUN_DASHSCOPE_KEY` 或 `VITE_DEEPSEEK_API_KEY` 才能联网回答
- TinyEditor 富文本编辑器。选中后写入 `VITE_TINY_EDITOR_ENABLED=true`

## 生成后的目录

项目名称以 `tiny-pro` 为例。前端目录固定为 `web`，与是否集成服务端无关。

只生成前端：

```text
tiny-pro
  web
```

选择集成 Nest.js，并继续填写数据库后，目录是：

```text
tiny-pro
  web
  nestJs
```

集成 Spring Boot 时，服务端目录是 `springboot`。勾选低代码设计器时，还会有 `lowcode-designer`。根目录是一个包工作区，`pnpm i` 或 `npm install` 会安装其中的 Node 子包。Spring Boot 是 Java 工程，不参与这个工作区。

## 启动

初始化结束时，命令行会打印下一步。常见两种：

只生成了前端：

```bash
cd tiny-pro
pnpm i
pnpm start:mock
```

已经集成 Nest.js 且构建工具为 Vite：

```bash
cd tiny-pro
pnpm i
pnpm dev
```

Vite 项目的 `pnpm dev` 只启动前端，并代理到 `http://127.0.0.1:3000`。后端需要另开终端：连数据库用 `pnpm dev:backend`，不连数据库用 `pnpm nest:mock`。Spring Boot 的启动方式见 [后端指南](./back-end-guide)。

浏览器打开 `http://localhost:3031/`。默认账号 `admin@no-reply.com` / `admin`。

默认构建工具是 Vite，上面的无后端 Mock 流程也只适用于 Vite。生产构建在 `web` 目录执行 `pnpm build`（或 `npm run build`）。

若初始化时选了 Webpack、Rspack 或 Farm，`web` 目录下的 `npm run start:mock` 只启动对应构建工具的开发服务器，API 仍代理到 `http://127.0.0.1:3000`，因此需要先启动 Nest.js 或 Spring Boot。若只生成前端且不准备后端，请选择 Vite。打包仍使用 `npm run build`。

构建产物目录按工具区分：

- Vite 读取 `VITE_OUT_DIR`，默认输出到 `web/dist`
- Webpack 和 Rspack 固定输出到 `web/dist`，不读取 `VITE_OUT_DIR`
- Farm 当前未配置自定义输出目录，也不读取 `VITE_OUT_DIR`，使用默认的 `web/dist`
