---
title: "Mock数据"
---

# Mock 数据

前端请求都走 `/api/**`。数据从哪来，取决于你怎么启动，同一时刻只用下面三种里的一种。

## 前端 mock（只生成前端，或本仓库 `pnpm dev`）

`web` 的 `start:mock` 会同时启动 Vite 和 `src/mock/index.ts`。mock 监听 `127.0.0.1:8848`。`VITE_USE_MOCK=true` 时，`/api` 代理到这个地址，路径保持 `/api`。

登录分两种：

- `VITE_MOCK_LOGIN_ENABLED=true`（只生成前端时由脚手架写入）：`src/store/modules/user` 在浏览器里签发 token，不请求 `/api/auth/login`
- 该开关为 `false`（本仓库 `pnpm dev`）：请求 `POST /api/auth/login`，字段是 `email`、`password`，账号 `admin@no-reply.com` / `admin`，返回 `accessToken` 和 `refreshToken`

新增一个 mock 接口时：

1. 在 `src/api/` 增加请求函数，URL 以 `/api` 开头
2. 在 `src/mock/` 增加处理函数，并由 `src/mock/handlers.ts` 汇总

8848 进程里的增删改存在内存中，重启该进程后回到代码里的初始数据。生产构建且 `VITE_USE_MOCK=true` 时，`src/main.ts` 改用 `src/mock/browser`，数据写在 `localStorage`。GitHub Pages 走的是这条路径。

## Nest mock（`pnpm nest:mock`）

后端 `MOCK_MODE=true`，不连接 MySQL 和 Redis。数据在 `nestJs/src/mock/data/`。生成的 Vite 项目在根目录使用 `pnpm dev` 启动前端；生成的 Webpack、Rspack 或 Farm 项目进入 `web` 目录执行 `npm run start:mock`。在 TinyPro 源码仓库中联调模板时使用 `pnpm dev:vite`。这些方式都让请求代理到 `3000` 端口。仓库根目录的 `pnpm dev` 启动的是前端 Mock，不会连接 Nest。

此时改的是 Nest 的 mock 数据，不是 `web/src/mock`。

## 真实数据库

Nest 使用 `pnpm dev:backend`，Spring Boot 使用 `mvn spring-boot:run -Dspring-boot.run.profiles=local`。生成的 Vite 项目前端使用 `pnpm dev`；生成的 Webpack、Rspack 或 Farm 项目进入 `web` 目录执行 `npm run start:mock`。TinyPro 源码仓库中的前端使用 `pnpm dev:vite`。演示接口由后端控制器提供，例如员工、项目、富文本和看板。路径见 [后端指南](./back-end-guide)。

连上 Nest 且 `PREVIEW_MODE=true` 时，这些接口里的写入会被拒绝，查询仍然可用。Spring Boot 的 `REJECT_START` 默认为 `false`，写入不会被拒绝。
