---
title: "后端指南"
---

# 后端指南

---

服务端可以是 Nest.js，也可以是 Spring Boot。只看页面时可以不启动服务端，见 [快速上手](./quick-start)。

## 怎么启动

| 方式 | 命令 | 依赖 |
| --- | --- | --- |
| Nest 内存数据 | 生成项目根目录 `pnpm nest:mock` | 无 MySQL、无 Redis。`MOCK_MODE=true` |
| Nest 开发库 | `pnpm dev:backend` | MySQL、Redis。配置见 `nestJs/.env` |
| Nest Docker | 在 `nestJs` 目录执行 `docker compose up -d` | Docker |
| Spring Boot 本地 | 在 `springboot` 目录执行 `mvn spring-boot:run -Dspring-boot.run.profiles=local` | JDK 17、Maven 3.9+、MySQL、Redis |
| Spring Boot Docker | 在 `springboot` 目录执行 `docker compose up -d --build` | Docker |

生成项目连接这些后端时，Vite 前端在项目根目录使用 `pnpm dev`；Webpack、Rspack 或 Farm 前端进入 `web` 目录执行 `npm run start:mock`。不要使用 Vite 的 `pnpm start:mock`，它会启动前端 Mock。在 TinyPro 源码仓库中联调 `template/` 下的后端时，前端应使用 `pnpm dev:vite`；仓库根目录的 `pnpm dev` 启动的也是前端 Mock，不会把请求转发给后端。代理目标是 `http://127.0.0.1:3000`，转发前会去掉 `/api`。因此本地后端的全局前缀保持 `/`。

Nest 健康检查：`curl http://127.0.0.1:3000/healthCheck`，返回 `success`。Swagger 需 `ENABLE_SWAGGER=true`，地址为 `http://localhost:3000/api`。

Spring Boot 的环境变量、默认账号和 Flyway 注意项写在模板的 `PROFILE-CONFIG.md`、`FLYWAY.md`。生成项目时，脚手架会把数据库连接写入 `application-local.properties`。结构变更只新增 `src/main/resources/db/migration` 下的脚本，例如 `V8__add_column.sql`，不要改已经执行过的文件。Hibernate 的 `ddl-auto` 为 `validate`，不会改表。

默认管理员：`admin@no-reply.com` / `admin`。

## 演示业务接口

非 mock 模式下，下列接口由 Nest 的 `src/demo` 提供，数据在 MySQL 中。Spring Boot 通过 Flyway 和初始化器提供同一批页面所需的数据。

| 模块 | 路径 |
| --- | --- |
| 员工 | `POST /employee/getEmployee`（分页）、`POST /employee/getEmployeeInfo`、`POST /employee/updateEmployeeInfo`、`DELETE /employee/delete` |
| 项目 | `POST /project/getProjectList`、`POST /project/create`、`POST /project/update`、`DELETE /project/delete` |
| 富文本 | `GET /editor/documents`、`POST /editor/document`、`POST /editor/document/update`、`DELETE /editor/document`，协同文档为 `editor/collaboration-document` |
| 看板与表单 | `GET /board/home`、`GET /user/getdata`、`GET /base/getdata`、`GET /step/getdata`、`GET /advance/getdata` |
| 应用 | `GET /application` |

Nest 默认 `PREVIEW_MODE=true`。这时上表里的员工、项目、富文本写入，以及把菜单绑到角色，都会被拒绝；新建菜单、词条、角色和权限仍然可以。Spring Boot 用 `REJECT_START`，模板里默认是 `false`。设为 `true` 后，同样会拒绝这些写入。

下文的环境变量、迁移和权限装饰器针对 Nest.js。阅读前建议了解 [Nest 文档](https://docs.nestjs.com/)，并能够在本机启动 MySQL 与 Redis。

## Nest 环境变量

本地开发时配置 `nestJs/.env`。Docker 与不连数据库的启动方式见上文。

| 配置项 | 类型 | 描述 |
|--------|------|------|
| DATABASE_HOST | string | 数据库IP |
| DATABASE_PORT | string | 数据库端口 |
| DATABASE_USERNAME | string | 数据库用户名 |
| DATABASE_PASSWORD | string | 数据库密码 |
| DATABASE_NAME | string | 数据库名 |
| DATABASE_SYNCHRONIZE | boolean | 是否自动同步<br/>这很危险, 如果设置为true, 请确保你的DATABASE_HOST是本地环境！ |
| DATABASE_AUTOLOADENTITIES | boolean | 是否自动加载Entry (建议设置为true) |
| AUTH_SECRET | string | JWT secrect |
| REDIS_SECONDS | number | AccessToken过期时间 |
| REDIS_HOST | string | Redis IP |
| REDIS_PORT | string | 数据库 端口 |
| EXPIRES_IN | string | JwT过期时间 (已废弃) |
| PAGINATION_PAGE | number | 默认页码 |
| PAGINATION_LIMIT | number | 默认页大小 |
| GLOBAL_PREFIX | string | api全局前缀 |
| MOCK_REGEX | string | mock接口glob表达式 |
| REFRESH_TOKEN_TTL | number | 刷新令牌过期时间 |
| DEVICE_LIMIT | number | 设备数量限制, -1表示无限制 |
| PREVIEW_MODE | boolean | 为 true 时拒绝带 `@Reject` 的接口。模板默认 true |
| MOCK_MODE | string | `true` 时不连接数据库。生成项目根目录的 `pnpm nest:mock` 或 Nest 目录的 `pnpm start:mock` 会自动设置 |
| ENABLE_SWAGGER | boolean | 是否启用 Swagger，默认 false |
| SWAGGER_TITLE | string | Swagger文档标题 |
| SWAGGER_DESC | string | Swagger文档简介 |
| SWAGGER_VERSION | string | Swagger文档版本 |

### 开发前检查清单

- [ ] 后端项目已被初始化
- [ ] `.env`文件中`DATABASE_HOST`**是开发环境**
- [ ] `.env`文件中`DATABASE_NAME`为开发库
- [ ] `.env`文件中`DATABASE_NAME`存在
- [ ] 确认 `DATABASE_SYNCHRONIZE`：脚手架生成的 `.env` 为 `false`；只在本机空库上临时改为 `true`，让 TypeORM 按实体建表。线上保持 `false`，用迁移脚本改结构
- [ ] `.env`文件中`REDIS_HOST`**是开发环境**
- [ ] MySQL服务可以正常访问
- [ ] Redis服务可以正常访问
- [ ] `dist`目录被删除 (可选,如果你不需要测试初始化数据的话)

配置好文件后您可以运行`npm run start:dev`来运行后端服务。当出现下述字样时，表示后端启动成功。

```
LOG [NestApplication] Nest application successfully started +11ms
Application is running on: http://[::1]:3000
```

### 生成迁移文件

有时，我们需要改动数据库结构。在修改完成后**必须**执行`pnpm run migrate:gen`来生成迁移文件。在运行该命令期间，请确保开发环境数据库可以访问。

#### 修改表结构

假设我们修改了 `User` 表. 它位于 `nestJs/libs/models/src` 下.

```diff
export class User {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  name: string;
  @Column()
+ nickName: string;
}
```

#### 运行迁移文件生成指令

1. 请确保你在`.env`文件中设置的`DATABASE_HOST`为开发数据库。
2. 运行 `pnpm run migrate:gen`
3. 当出现`Success! Migration file created at migrations/<运行时的时间戳>-TinyPro.js`命令后则表示迁移文件生成成功
4. 运行 `pnpm run migrate:run`指令或`node migrate.js`来应用迁移文件。当出现了 `Now you can safely launched the project` 字样。表示迁移文件已经被安全的应用到了数据库中。

## 初始化数据

初始化器分为两类：

- 应用、菜单、权限、角色和用户属于核心初始化器，对外提供 `run()`。`AppModule.onModuleInit` 检查 Redis 里的 `FLAG:INSTALL` 后，会依次显式调用这些初始化器的 `run()`，最后记录安装完成。新增核心初始化器时，还必须在 `AppModule.onModuleInit` 中加入对应调用。
- 员工、项目、富文本等演示数据初始化器实现自己的 `onModuleInit`，由 Nest 生命周期触发。

种子数据仍写在各模块的 `*.initializer.ts`。已有数据库不会因为修改 initializer 而自动更新。

## 国际化

> 这里的国际化指的是报错信息的国际化

后端采用的是`nestjs-i18n`依赖库。国际化词条放在`i18n/<lang>/xxx.json`下

```
i18n
  enUS
    exception.json
    validation.json
  zhCN
    exception.json
    validation.json
```

目前仅支持`enUS`与`zhCN`两种语言，且`fallback`为`enUS`.

### 报错时候使用国际化词条

后端服务遵循`Restful`规范，可以直接抛出错误使用HttpStatusCode来代替错误代码。如果需要使用国际化词条，请确保该词条已经存在于`enUS|zhCN/exception.json`文件内。假设有一个服务`PolicyService`需要抛出一个`409`错误。

1. 添加国际化词条
2. 在服务中注入`I18nService`
3. 使用该词条

在 `zhCN/exception.json` 中补充 `policy.exists`，文件中原有字段保持不变：

```json
{
  "policy": {
    "exists": "Policy已存在"
  }
}
```

```ts
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { I18nTranslations } from '../.generate/i18n.generated';
import { I18nContext, I18nService } from 'nestjs-i18n';
@Injectable()
export class PolicyService {
  constructor(
    private readonly i18n: I18nService<I18nTranslations>
  ) {}
  createPolicy(){
    const exists = ...;
    if (exists){
      throw new HttpException(
        this.i18n.translate('exception.policy.exists', {
          lang: I18nContext.current().lang,
        }),
        HttpStatus.CONFLICT // 409
      )
    }
    //....
  }
}
```

## 接口权限管理

### Token管理

凡是**没有**被`Public`修饰器修饰的接口，均会被`auth/auth.guard.ts`进行校验，如果**token不存在**、**token过期**、**token不合法**，均不允许访问。

### 权限控制

如果一个接口没有被`Permission`修饰器进行修饰，那么这个接口是**允许**所有**已经登录**的用户访问。如果一个接口**被**`Permission`修饰器进行修饰，那么该接口**仅允许**拥有该权限的用户访问，其余用户会返回**403**错误代码

默认`admin`用户存在超级权限`(*)`, 拥有该权限且已经登陆的用户可以访问任何接口。

例如

```ts
@Controller('/policy')
export class PolicyController {
  @Get('/list')
  async getPolicy(){}
}
```

上述代码中`GET /policy/list`是一个不公开，不受保护的接口。我们可以使用`Permission`修饰器对他进行权限认证，当且仅当用户角色存在`policy::get::list`权限时才放行

```ts
@Controller('/policy')
export class PolicyController {
  @Get('/list')
  @Permission('policy::get::list')
  async getPolicy(){}
}
```

这样一来`GET /policy/list`就只允许拥有`policy::get::list`权限的角色访问，其余角色访问则会返回一个403错误

但有些时候我们需要一个接口允许未登陆的用户访问。例如我们在登陆的时候经常需要获取免责声明，那么我们就可以写一个`GET /policy`接口，用于获取一个免责声明的法律条文。

所以我们可以添加如下

```ts
@Controller('/policy')
export class PolicyController {
  @Get('/list')
  @Permission('policy::get::list')
  async getPolicies(){}
  @Get('/')
  @Public()
  async getPolicy(){}
}
```

这样一来`GET /policy/list`接口只允许**登录**且**拥有policy::get::list**权限的角色访问。`GET /policy`接口则允许**未登陆**的**所有角色**进行访问。

如果未来的某一天，我们需要让`/policy/*`都允许未登录的用户访问，那么我们可以这么写

```ts
@Public()
@Controller('/policy')
export class PolicyController {
  @Get('/list')
  async getPolicies(){}
  @Get('/')
  async getPolicy(){}
}
```

这样一来，所有的policy接口都可以被未登录的用户访问了

## 遇到困难?

加官方小助手微信 opentiny-official，加入技术交流群

## 常见问题

### 打包速度慢

请阅读[SWC](https://docs.nestjs.com/recipes/swc)

### 提示 `Lock file exists, if you want init agin, please remove dist or dist/lock`

- 对于 `1.x` 用户来说可以直接删除 `dist/lock` 文件夹.
- 对于 `2.x` 用户来说可以在redis中执行 `DEL FLAG:INSTALL`

### docker 部署时数据库超时

在新版本中我们加入了 `wait4x` 来检查 `mysql` 容器情况。但这并不能完全避免因为 `mysql` 启动过慢而导致的容器启动失败。在业务容器中我们设定的轮询时间为2s, 最多等待60s. 如果超时请按照如下检查表逐一排查

1. MySQL容器是否启动成功?
2. MySQL容器是否初始化成功?
3. 业务容器环境变量是否正确?
