# TinyPro
<!-- ALL-CONTRIBUTORS-BADGE:START - Do not remove or modify this section -->
[![All Contributors](https://img.shields.io/badge/all_contributors-8-orange.svg?style=flat-square)](#contributors-)
<!-- ALL-CONTRIBUTORS-BADGE:END -->

TinyCLI 是一个跨平台的前端工程化 CLI 工具，为开发者提供一系列开发套件及工程插件，覆盖前端开发的整个链路，保证团队开发过程的一致性和可复制性。

TinyPro 是 TinyCLI 的一个套件，用来初始化开箱即用、前后端分离的中后台项目。在线体验：[https://opentiny.github.io/tiny-pro](https://opentiny.github.io/tiny-pro)。

特性：
- 支持 NestJS / Spring Boot 后端
- 支持通过可视化方式配置菜单
- 细粒度权限管理：角色、用户、菜单、组件权限
- 支持多种构建工具：Webpack / Vite / Rspack / Farm
- 可集成低代码设计器、TinyRobot、TinyEditor
- 多级菜单
- 页签模式
- Mock 数据
- 主题定制
- 国际化

官网：[https://opentiny.design/tiny-pro](https://opentiny.design/tiny-pro)

## 环境准备

安装 Node.js（`20.19+` 或 `22.12+`）和 npm，再安装 TinyCLI：

```bash
npm install @opentiny/cli -g
tiny -v
```

只体验页面时，到这里就可以开始。接入真实后端时再准备：

| 选择 | 还需要 |
| --- | --- |
| Nest.js，内存数据联调 | 无 |
| Nest.js，连接数据库 | MySQL 8、Redis |
| Spring Boot | JDK 17、Maven 3.9+、MySQL 8、Redis。只用 Docker 时，本机不必单独安装这些 |

## 创建项目

```bash
tiny init pro
```

交互里客户端是 Vue。服务端默认「仅生成前端项目」，也可以选 Nest.js 或 Spring Boot。构建工具默认 Vite。额外功能可多选 TinyRobot、TinyEditor。低代码设计器单独询问，默认不集成。

推荐第一次先保持默认：只生成前端，构建工具选 Vite，额外功能先不选。

选了服务端并选择「已完成数据库服务安装，开始配置」时，会继续询问 Redis 和 MySQL 的地址、端口、库名、账号和密码。库名没有默认值，需要事先建好一个空库。Nest.js 示例库名是 `demo_tiny_pro`，Spring Boot 示例库名是 `tinypro_db`。选择「暂不配置服务端」不会生成后端目录，需要后端时请重新初始化并完成配置。

生成 Spring Boot 项目时，脚手架会把当时填写的数据库和 Redis 配置作为具体值写入 `springboot/src/main/resources/application-local.properties`。之后要更换连接信息，应直接修改该文件；仅设置 `MYSQL_*` 或 `REDIS_*` 环境变量不会覆盖这些生成值。

项目名以 `tiny-pro` 为例。前端目录固定叫 `web`：

```text
tiny-pro
  web
```

集成 Nest.js 后还有 `nestJs`。集成 Spring Boot 后目录名是 `springboot`。勾选低代码设计器后还有 `lowcode-designer`。Spring Boot 是 Java 工程，不参与根目录的 npm / pnpm 工作区。

## 启动项目

初始化结束时，命令行会打印下一步。浏览器访问 [http://localhost:3031/](http://localhost:3031/)。页面带上下文前缀，默认是 `/vue-pro/`，打开根地址会转到登录页。

账号 `admin@no-reply.com`，密码 `admin`。

### 只生成前端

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

这条命令会同时启动 Mock 服务（`http://127.0.0.1:8848`）和前端。登录在浏览器里签发 token，菜单和页面数据由 Mock 服务提供。

### 集成了 Nest.js

在项目根目录安装依赖：`pnpm i` 或 `npm install`。构建工具为 Vite 时，前端用 `pnpm dev`（或 `npm run dev`），把 `/api` 代理到 `http://127.0.0.1:3000`。若选择 Webpack、Rspack 或 Farm，则进入 `web` 目录执行 `npm run start:mock` 启动前端。这些后端联调方式都不要使用前端 Mock。

不连接数据库时，另开一个终端：

```bash
# 终端 1
pnpm nest:mock

# 终端 2
pnpm dev
```

`nest:mock` 使用内存数据，登录、用户、角色、菜单、国际化和演示接口都读 `nestJs/src/mock/data/`。改这些 TypeScript 文件后，监听进程会重新编译并重启。接口运行时改过的数据只在内存里，重启后以文件内容为准。

连接 MySQL 和 Redis 时：

1. 创建 `.env` 里 `DATABASE_NAME` 对应的空数据库。脚手架写入的 `DATABASE_SYNCHRONIZE` 是 `false`。只在本机空库上把它改为 `true`，TypeORM 才会按实体建表。线上不要打开自动同步。
2. 确认 Redis 可访问：`redis-cli ping` 返回 `PONG`。
3. 启动：

```bash
# 终端 1
pnpm dev:backend

# 终端 2
pnpm dev
```

看到 `Nest application successfully started` 即表示后端已启动。首次启动会写入菜单、角色、权限和管理员。字段说明见 [后端指南](./docs/back-end-guide.md)。

也可以在 `nestJs` 目录执行 `docker compose up -d`。`.env` 里的库名和账号需要与 Compose 中的 MySQL 一致；容器内数据库主机名是 `mysql`，Redis 主机名是 `redis`。三个容器都是 `Up` 之后，再按所选构建工具启动前端：Vite 在项目根目录执行 `pnpm dev`，其他构建工具在 `web` 目录执行 `npm run start:mock`。

Nest 默认处于演示模式（`PREVIEW_MODE=true`）。绑定菜单，以及员工、项目、富文本的写入会被拒绝。把 `nestJs/.env` 里的 `PREVIEW_MODE` 改为 `false` 并重启后，这些操作才会保存。新建菜单和词条不受影响。

### 集成了 Spring Boot

在 `springboot` 目录启动，默认端口 `3000`。前端按构建工具启动：Vite 在项目根目录执行 `pnpm dev`，Webpack、Rspack 或 Farm 在 `web` 目录执行 `npm run start:mock`。本地联调保持 `GLOBAL_PREFIX=/`，前端转发时会去掉 `/api` 前缀。

本地启动前创建空库，名称与 `springboot/src/main/resources/application-local.properties` 里的 JDBC 地址一致：

```sql
CREATE DATABASE tinypro_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

生成项目的数据库和 Redis 连接已经写入 `application-local.properties`。需要调整时，修改其中的 `spring.datasource.*` 和 `spring.data.redis.*`。JWT 密钥仍可通过环境变量覆盖。PowerShell：

```powershell
$env:JWT_SECRET = "change-this-jwt-secret"
```

`JWT_SECRET` 至少 8 个字符。使用 AI 对话时再设置 `LLM_API_KEY`。

```bash
cd springboot
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

健康检查：`curl http://localhost:3000/healthCheck`，正常返回 `success`。空库首次启动会创建默认管理员，账号同上。

只用 Docker 时：

```bash
cd springboot
docker compose up -d --build
```

环境变量、Flyway 和常见问题见生成项目里的 `springboot/README.md`。本仓库中的同一份说明在 [template/springboot/README.md](./template/springboot/README.md)。

## 构建工具和可选功能

构建工具在初始化时选定。上面的无后端 Mock 流程仅适用于 Vite，它的 `start:mock` 会同时启动 8848 Mock 服务和前端。

选了 Webpack、Rspack 或 Farm 时，`web` 目录的 `npm run start:mock` 只启动对应的开发服务器，API 仍代理到 `http://127.0.0.1:3000`，因此需要先启动 Nest.js 或 Spring Boot。若只生成前端且不准备后端，请选择 Vite。生产构建仍执行 `npm run build`。

| 功能 | 初始化后如何使用 |
| --- | --- |
| TinyEditor | `web/dev.env` 中 `VITE_TINY_EDITOR_ENABLED=true` 时，表单里的富文本页可用 |
| TinyRobot | 布局中会出现对话组件。在 `web/.env` 填写 `VITE_ALIYUN_DASHSCOPE_KEY` 或 `VITE_DEEPSEEK_API_KEY` |
| 低代码设计器 | `cd lowcode-designer && pnpm dev`，默认 `http://localhost:8090` |

## 打包

前端在 `web` 目录执行 `pnpm build`（或 `npm run build`）。Nest.js 在 `nestJs` 目录执行 `npm run build`。Spring Boot 在 `springboot` 目录执行 `mvn clean package -DskipTests`。

## 常见问题

**绑定菜单被拒绝。** Nest 默认 `PREVIEW_MODE=true`。改为 `false` 并重启后再绑定。Spring Boot 用的是 `REJECT_START`，默认关闭，不会拒绝这些操作。

**想重新灌入初始菜单和账号。** 在 Redis 执行 `DEL FLAG:INSTALL`，并换一个空库后再启动。

**Docker 报 3306 端口已被占用。** 本机 MySQL 已经监听了 3306。停掉本机服务，或改掉 Compose 对外发布的端口。

**刷新后 404。** 生产环境需要把前端路由回退到入口页，见 [Vue Router 的服务器配置说明](https://router.vuejs.org/guide/essentials/history-mode.html#Example-Server-Configurations)。

## 继续阅读

| 文档 | 内容 |
| --- | --- |
| [快速上手](./docs/quick-start.md) | 生成项目的启动、Docker 和打包 |
| [总览](./docs/start.md) | 初始化选项和生成后的目录 |
| [后端指南](./docs/back-end-guide.md) | Nest 环境变量、演示接口 |
| [前端指南](./docs/front-end-guide.md) | 页面、请求和工程结构 |
| [路由与菜单](./docs/menu.md) | 菜单如何下发到侧边栏 |
| [新增页面](./docs/newpage.md) | 按后台菜单新增页面 |
| [权限控制](./docs/permissions.md) | 角色、按钮权限 |

本地预览文档站：`pnpm docs:dev`。

## 在本仓库中修改模板

本仓库是脚手架源码。`tiny init pro` 会把模板拷贝成用户项目：`template/tinyvue` 生成后叫 `web`，`template/nestJs` 仍叫 `nestJs`，`template/springboot` 仍叫 `springboot`。

克隆本仓库后想直接看页面：

```bash
pnpm i
pnpm dev
```

这里的 `pnpm dev` 启动的是前端模板的 Mock。连接本仓库里的 Nest 模板时，一个终端执行 `pnpm nest:mock` 或 `pnpm dev:backend`，另一个终端执行 `pnpm dev:vite`。Spring Boot 模板的启动方式见 [template/springboot/README.md](./template/springboot/README.md)。

## 维护者

添加官方小助手微信：opentiny-official，加入我们的技术交流群。

## Contributors ✨

Thanks goes to these wonderful people ([emoji key](https://allcontributors.org/docs/en/emoji-key)):

<!-- ALL-CONTRIBUTORS-LIST:START - Do not remove or modify this section -->
<!-- prettier-ignore-start -->
<!-- markdownlint-disable -->
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="12.5%"><a href="https://kagol.github.io/blogs"><img src="https://avatars.githubusercontent.com/u/9566362?v=4?s=100" width="100px;" alt="Kagol"/><br /><sub><b>Kagol</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=kagol" title="Code">💻</a></td>
      <td align="center" valign="top" width="12.5%"><a href="https://github.com/GaoNeng-wWw"><img src="https://avatars.githubusercontent.com/u/31283122?v=4?s=100" width="100px;" alt="GaoNeng"/><br /><sub><b>GaoNeng</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=GaoNeng-wWw" title="Code">💻</a></td>
      <td align="center" valign="top" width="12.5%"><a href="https://github.com/discreted66"><img src="https://avatars.githubusercontent.com/u/190872652?v=4?s=100" width="100px;" alt="liukun"/><br /><sub><b>liukun</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=discreted66" title="Code">💻</a></td>
      <td align="center" valign="top" width="12.5%"><a href="https://github.com/hu-qi"><img src="https://avatars.githubusercontent.com/u/17986122?v=4?s=100" width="100px;" alt="huqi"/><br /><sub><b>huqi</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=hu-qi" title="Code">💻</a></td>
      <td align="center" valign="top" width="12.5%"><a href="https://github.com/Muyu-art"><img src="https://avatars.githubusercontent.com/u/72800755?v=4?s=100" width="100px;" alt="CatWithFish"/><br /><sub><b>CatWithFish</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=Muyu-art" title="Code">💻</a></td>
      <td align="center" valign="top" width="12.5%"><a href="https://github.com/zzcr"><img src="https://avatars.githubusercontent.com/u/18521562?v=4?s=100" width="100px;" alt="ajaxzheng"/><br /><sub><b>ajaxzheng</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=zzcr" title="Code">💻</a></td>
      <td align="center" valign="top" width="12.5%"><a href="https://github.com/zhaoxiaofeng876"><img src="https://avatars.githubusercontent.com/u/66005052?v=4?s=100" width="100px;" alt="zhaoxiaofeng876"/><br /><sub><b>zhaoxiaofeng876</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=zhaoxiaofeng876" title="Code">💻</a></td>
      <td align="center" valign="top" width="12.5%"><a href="https://blog.vaebe.cn/"><img src="https://avatars.githubusercontent.com/u/52314078?v=4?s=100" width="100px;" alt="vae"/><br /><sub><b>vae</b></sub></a><br /><a href="https://github.com/opentiny/tiny-pro/commits?author=vaebe" title="Code">💻</a></td>
    </tr>
  </tbody>
</table>

<!-- markdownlint-restore -->
<!-- prettier-ignore-end -->

<!-- ALL-CONTRIBUTORS-LIST:END -->

This project follows the [all-contributors](https://github.com/all-contributors/all-contributors) specification. Contributions of any kind welcome!
