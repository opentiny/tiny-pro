---
title: "目录结构"
---

# 目录结构

`tiny init pro` 生成的项目由 pnpm workspace 管理。下面以项目名 `tiny-pro`、同时集成了 Nest.js 和低代码设计器为例。只生成前端时没有 `nestJs`，但仍可按需集成 `lowcode-designer`。选 Spring Boot 时，目录名是 `springboot`。

```text
tiny-pro
├── package.json            # 根脚本：dev、dev:backend、nest:mock
├── pnpm-workspace.yaml
├── web                     # Vue 前端
├── nestJs                  # 可选，Nest.js 后端
└── lowcode-designer        # 可选，低代码设计器
```

日常改页面，主要在 `web/src`。被多个页面使用的组件放 `web/src/components`，只被一个页面使用的组件放在该页面目录下，例如 `web/src/views/role/info/components/`。

## 前端 web/src

```text
src
├── api            # axios 封装，拦截器在 api/interceptor.ts
├── assets         # 样式与图片
├── components     # 顶栏、菜单、面包屑、主题、页脚
├── config         # settings.json 等界面配置
├── directive      # v-permission
├── hooks          # 组合式函数，主题在 hooks/useTheme.ts
├── layout         # default-layout、general-layout、page-layout
├── locale         # 本地文案，zh-CN / en-US
├── locales.json   # 后台国际化初始化数据
├── mock           # 8848 端口的 mock 服务；静态部署时还有浏览器内 mock
├── router
│   ├── constant.ts          # 登录、404、布局容器
│   ├── guard/menu.ts        # 把后台菜单挂成路由
│   └── routes/modules       # 仅 meta.hidden 的隐藏子页
├── store          # Pinia：app、user、tab-bar、tabs、菜单
├── utils
└── views          # 页面
    ├── board      # 看板、工作台
    ├── form       # 基础表单、分步表单、富文本
    ├── list       # 查询表格、卡片列表、高级列表
    ├── menu       # 菜单管理
    ├── role
    ├── permission
    ├── user       # 个人中心
    ├── userManager
    ├── locale     # 国际化管理
    ├── login
    ├── profile
    ├── result
    └── exception
```

环境变量在 `web/dev.env`。协作编辑的 WebSocket 地址在 `web/.env.example` 的 `VITE_COLLAB_WEBSOCKET_URL`。

## Nest.js

```text
nestJs/src
├── auth           # 登录与 JWT
├── user
├── role
├── permission
├── menu           # 菜单树，前端侧边栏的数据来源
├── i18            # 国际化词条
├── mock           # MOCK_MODE 下的内存数据
├── demo           # 员工、项目、富文本、看板等演示接口
├── public         # Public、Permission、Reject 等装饰器
└── app.module.ts
```

共享库在 `nestJs/libs`。环境变量见 `nestJs/.env`，字段说明以 `.env.example` 为准。

## Spring Boot

```text
springboot
├── pom.xml
├── docker-compose.yml
├── FLYWAY.md
├── PROFILE-CONFIG.md
└── src/main
    ├── java/com/TinyPro
    └── resources
        ├── application.properties
        ├── application-local.properties
        └── db/migration          # V1 起的 Flyway 脚本
```
