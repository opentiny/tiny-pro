---
title: "快速上手"
---

# 快速上手

本文说明 `tiny init pro` 生成出来的项目怎么跑起来。安装、选项和常用命令的总览见站内的 [总览](./start)。在本仓库里改模板时，前端源码在 `template/tinyvue`（生成后为 `web`），Nest.js 在 `template/nestJs`，Spring Boot 在 `template/springboot`。

## 环境

- Node.js `^20.19.0` 或 `>=22.12.0`
- npm，或 pnpm
- TinyCLI：`npm install @opentiny/cli -g`

```bash
tiny init pro
```

推荐的首次体验：项目名称随意，服务端选「仅生成前端项目」，构建工具选 Vite，额外功能先不选。这样不需要 MySQL 和 Redis。

选了 Nest.js 或 Spring Boot 并选择「已完成数据库服务安装」时，会继续询问：

```text
* 请输入Redis地址： localhost
* 请输入Redis端口： 6379
* 请选择数据库类型： MySql
* 请输入数据库地址： localhost
* 请输入数据库端口： 3306
* 请输入数据库名称：
* 请输入登录用户名： root
* 请输入密码：
```

数据库名称没有默认值，需要自己填写。Nest 模板示例库名是 `demo_tiny_pro`，Spring Boot 示例库名是 `tinypro_db`。库需要事先建好，并且是空库。

## 只生成前端

```bash
cd tiny-pro
pnpm i
pnpm start:mock
```

npm：

```bash
cd tiny-pro
npm install
npm run start:mock
```

这条命令会同时启动：

- Mock 服务：`http://127.0.0.1:8848`
- 前端：`http://localhost:3031/`

页面地址带上下文前缀 `VITE_CONTEXT`，默认是 `/vue-pro/`。打开根地址会转到登录页。账号 `admin@no-reply.com`，密码 `admin`。

只生成前端时，`VITE_MOCK_LOGIN_ENABLED=true`。登录在浏览器里签发 token，不请求 `/api/auth/login`。菜单和页面数据仍由 8848 的 mock 服务提供。

## 集成 Nest.js

在项目根目录安装依赖：`pnpm i` 或 `npm install`。下面的前端命令以 Vite 为例；Webpack、Rspack 和 Farm 的启动方式见后文“构建工具和可选功能”。

### 不连接数据库

```bash
# 终端 1
pnpm nest:mock

# 终端 2
pnpm dev
```

`nest:mock` 等价于在 `nestJs` 目录执行 `npm run start:mock`，环境变量 `MOCK_MODE=true`。登录、用户、角色、菜单、国际化和演示接口都读 `nestJs/src/mock/data/`。改这些 TypeScript 文件后，监听进程会重新编译并重启。接口运行时改过的数据只在内存里，重启后以文件内容为准。

Vite 前端此时应使用 `pnpm dev`，而不是 `pnpm start:mock`。`dev` 把 `/api` 代理到 `http://127.0.0.1:3000`。

### 连接 MySQL 和 Redis

1. 创建 `.env` 里 `DATABASE_NAME` 对应的空数据库。脚手架写入的 `.env` 中 `DATABASE_SYNCHRONIZE` 为 `false`。本地想让 TypeORM 按实体建表时，把该项改为 `true`，并且确认 `DATABASE_HOST` 指向本机。线上不要打开自动同步。
2. 确认 Redis 可访问：`redis-cli ping` 返回 `PONG`。
3. 启动：

```bash
# 终端 1，在项目根目录
pnpm dev:backend

# 终端 2
pnpm dev
```

`dev:backend` 等价于在 `nestJs` 目录执行 `npm run start:dev`。看到 `Nest application successfully started` 和 `Application is running on: http://[::1]:3000` 即表示后端已启动。

首次启动会写入菜单、角色、权限和管理员。Redis 里已有 `FLAG:INSTALL` 时会跳过初始化。需要重新初始化时，在 Redis 执行 `DEL FLAG:INSTALL`，并换一个空库。

Swagger 默认关闭。在 `.env` 中设置 `ENABLE_SWAGGER=true` 后重启，访问 `http://localhost:3000/api`。

### Docker

在 `nestJs` 目录执行 `docker compose up -d`。`.env` 中的数据库名、账号需要和 Compose 里的 MySQL 环境变量一致；容器内的数据库主机名是 `mysql`，Redis 主机名是 `redis`。Windows 上请先启动 Docker Desktop。

`docker ps` 中业务、MySQL、Redis 的状态都为 `Up` 后，再按所选构建工具启动前端：Vite 在项目根目录执行 `pnpm dev`，其他构建工具在 `web` 目录执行 `npm run start:mock`。

## 集成 Spring Boot

Spring Boot 不参与 npm 工作区。在 `springboot` 目录：

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

本地需要 JDK 17、Maven 3.9+、MySQL 和 Redis。脚手架会把数据库地址写入 `src/main/resources/application-local.properties`。用 Docker 时：

```bash
cd springboot
docker compose up -d --build
```

健康检查：`curl http://localhost:3000/healthCheck`，正常返回 `success`。前端按构建工具启动：Vite 在项目根目录执行 `pnpm dev`，其他构建工具在 `web` 目录执行 `npm run start:mock`。本地联调保持 `GLOBAL_PREFIX=/`，前端会去掉 `/api` 前缀再转发。细节、Flyway 和环境变量见 [后端指南](./back-end-guide)。

## 构建工具和可选功能

构建工具在初始化时选定，默认 Vite。上文“不连接后端”的完整 Mock 流程仅适用于 Vite，它的 `start:mock` 会同时启动 8848 Mock 服务和前端。

选 Webpack、Rspack 或 Farm 时，脚手架会改写 `web/package.json` 里的 `start:mock` 和 `build`，并删除其他构建配置。此时 `start:mock` 只启动对应构建工具的开发服务器，不会启动 8848 Mock；API 仍代理到 `http://127.0.0.1:3000`，因此需要先启动 Nest.js 或 Spring Boot。若只生成前端且不准备后端，请选择 Vite。在 `web` 目录执行 `npm run start:mock` 启动开发服务器，执行 `npm run build` 打包，不要再使用仍指向 Vite 的 `dev` 脚本。

| 功能 | 初始化后如何使用 |
| --- | --- |
| TinyEditor | `web/dev.env` 中 `VITE_TINY_EDITOR_ENABLED=true` 时，表单里的富文本页可用 |
| TinyRobot | 布局中会出现对话组件。在 `web/.env` 填写 `VITE_ALIYUN_DASHSCOPE_KEY` 或 `VITE_DEEPSEEK_API_KEY` |
| 低代码设计器 | `cd lowcode-designer && pnpm dev`，默认 `http://localhost:8090`。前端用 `VITE_LOWCODE_DESIGNER_URL` 指向它 |

## 打包

前端在 `web` 目录执行 `pnpm build`。Nest 在 `nestJs` 目录执行 `npm run build`，或在该目录用 `docker build -t tinypro:latest .`。Spring Boot 在 `springboot` 目录执行 `mvn clean package -DskipTests`。

## 常见问题

**绑定菜单被拒绝。** Nest 默认打开演示模式（`PREVIEW_MODE=true`），「绑定菜单」这类写操作会被拒绝。把该项改为 `false` 并重启后再绑定。新建菜单和词条不受影响。Spring Boot 用的是另一个开关 `REJECT_START`，默认关闭，不会拒绝这些操作。

**提示 Lock file exists，或想重新灌入初始菜单和账号。** 当前版本把「已经安装过」记在 Redis 的 `FLAG:INSTALL`。执行 `DEL FLAG:INSTALL`，并换一个空库后再启动。更早的版本是删除 `dist/lock`。

**Docker 报 3306 端口已被占用。** 本机 MySQL 已经监听了 3306。停掉本机服务，或改掉 Compose 对外发布的端口。

**Docker 拉取镜像超时。** 先执行 `docker pull node:alpine` 和 `docker pull node:lts`，再 `docker compose up -d`。

**前端跨域。** 开发环境改对应构建工具的代理。Vite 在 `web/config/vite.config.dev.ts` 的 `server.proxy`。

**刷新后 404。** 生产环境需要把前端路由回退到入口页，见 [Vue Router 的服务器配置说明](https://router.vuejs.org/guide/essentials/history-mode.html#Example-Server-Configurations)。

遇到问题可以添加官方小助手微信 `opentiny-official`。
