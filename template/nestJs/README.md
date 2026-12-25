# TinyPro Nest.js

本目录是 TinyPro 的 Nest.js 后端，默认端口 `3000`。`tiny init pro` 选择 Nest.js 后，目录名是 `nestJs`。

`npm run start:mock` 使用内存数据，不连接数据库。`npm run start:dev` 连接本机的 MySQL 8 和 Redis。

## 安装

```bash
npm install
```

也可以使用 pnpm。在脚手架仓库里开发时，先在仓库根目录执行 `pnpm i`。

## 内存数据

```bash
npm run start:mock
```

这条命令设置 `MOCK_MODE=true`。登录、用户、角色、菜单、国际化和演示接口读取 `src/mock/data/`。修改这些 TypeScript 文件后，监听进程会重新编译并重启。接口运行时改过的数据只在内存里，重启后以文件内容为准。

Vite 前端在 `web` 目录使用 `npm run dev`（生成项目里可在根目录执行 `pnpm dev`）。Webpack、Rspack 或 Farm 前端在 `web` 目录执行 `npm run start:mock`；该命令只启动开发服务器，请先启动本 Nest 服务。账号 `admin@no-reply.com` / `admin`。

## 连接 MySQL 和 Redis

复制 `.env.example` 为 `.env`，按本机修改数据库和 Redis。启动前确认：

1. MySQL、Redis 可访问
2. `DATABASE_NAME` 指向的数据库已经建好。本地空库可以把 `DATABASE_SYNCHRONIZE` 设为 `true`，让 TypeORM 建表；线上保持 `false`
3. `DATABASE_AUTOLOADENTITIES` 为 `true`
4. `DATABASE_USERNAME` 对该库有读写权限

```bash
npm run start:dev
```

看到 `Nest application successfully started` 即表示已启动。首次启动写入菜单、角色、权限和管理员。Redis 中已有 `FLAG:INSTALL` 时会跳过。需要重做初始化时执行 `DEL FLAG:INSTALL`，并换一个空库。

健康检查：`curl http://127.0.0.1:3000/healthCheck`，返回 `success`。Swagger 默认关闭。设置 `ENABLE_SWAGGER=true` 后重启，打开 `http://localhost:3000/api`。

字段说明见 `.env.example`。

## Docker

安装 Docker 后，在本目录执行：

```bash
docker compose up -d
```

`.env` 中的库名、账号、密码需要和 Compose 里的 MySQL 一致。容器内 `DATABASE_HOST` 为 `mysql`，`REDIS_HOST` 为 `redis`。

## 和前端一起用

前端开发请求使用 `/api`，代理转发前会去掉这个前缀。本服务的 `GLOBAL_PREFIX` 保持 `/`。

`PREVIEW_MODE=true` 时可以查询，也可以新建菜单、词条、角色和权限。绑定菜单，以及修改、删除用户、菜单、权限和演示数据，会被拒绝。要在后台绑定菜单，先把 `.env` 里的 `PREVIEW_MODE` 改为 `false` 再重启。

`MOCK_MODE` 不是 `true` 时，演示页面走真实接口，数据在 MySQL：

| 模块 | 路径 |
| --- | --- |
| 员工 | `POST /employee/getEmployee`、`POST /employee/updateEmployeeInfo`、`DELETE /employee/delete` |
| 项目 | `POST /project/getProjectList`、`POST /project/create`、`POST /project/update`、`DELETE /project/delete` |
| 富文本 | `GET /editor/documents`、`POST /editor/document`、`POST /editor/document/update` |
| 看板与表单 | `GET /board/home`、`GET /user/getdata`、`GET /base/getdata`、`GET /step/getdata` |
| 应用 | `GET /application` |

## 二次开发

- 权限：`@Permission('模块::操作')`，与前端 `v-permission` 一致。公开接口使用 `@Public()`
- 种子数据写在各模块的 `*.initializer.ts`。已经初始化过的库不会因为改了 initializer 而自动更新
- 改表结构后执行 `npm run migrate:gen`，再执行 `npm run migrate:run`
- 错误文案放在 `i18n/zhCN` 与 `i18n/enUS`

遇到问题可以添加官方小助手微信 `opentiny-official`。
