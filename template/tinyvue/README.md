# TinyPro 前端

本目录是 TinyPro 的 Vue 前端。`tiny init pro` 生成后，目录名为 `web`。默认构建工具是 Vite，初始化时也可以选 Webpack、Rspack 或 Farm。

Node.js 需要 `20.19+` 或 `22.12+`。npm 和 pnpm 都可以。在脚手架仓库里开发时，先在仓库根目录执行 `pnpm i`，不必在本目录单独安装。

## 启动

```bash
npm i
```

使用 Vite 时，只看页面、不连接后端：

```bash
npm run start:mock
```

会同时启动 Mock（`http://127.0.0.1:8848`）和页面（[http://localhost:3031/](http://localhost:3031/)）。账号 `admin@no-reply.com` / `admin`。页面路径带前缀 `VITE_CONTEXT`，默认 `/vue-pro/`。

连接已经启动的 Nest.js 或 Spring Boot（默认 `http://127.0.0.1:3000`）：

```bash
npm run dev
```

先启动后端，再执行这条命令。`dev` 把 `/api` 代理到后端，不会再开前端 Mock。单独启动 Mock 服务：`npm run mock`。

选了 Webpack、Rspack 或 Farm 时，脚手架仍会把开发命令写成 `npm run start:mock`，但该命令只启动对应构建工具的开发服务器，不会启动 8848 Mock。API 会代理到 `http://127.0.0.1:3000`，因此需要先启动 Nest.js 或 Spring Boot。若只生成前端且不准备后端，请选择 Vite。生产构建仍执行 `npm run build`。

## 目录

```text
src
  api          # 接口
  assets
  components   # 多页面共用
  directive    # v-permission
  hooks
  layout       # 页面使用 general-layout
  locale       # 本地文案
  mock         # 8848 mock，以及静态部署用的浏览器 mock
  router       # 业务菜单不写在这里，由后台下发
  store
  views        # 页面。单页组件放在该页目录下
```

环境变量在 `dev.env`。TinyEditor 由 `VITE_TINY_EDITOR_ENABLED` 控制。集成 TinyRobot 后，在 `.env` 填写 `VITE_ALIYUN_DASHSCOPE_KEY` 或 `VITE_DEEPSEEK_API_KEY`。

## 新增页面

侧边栏来自后台菜单。业务页面不要加到 `src/router/routes/modules`，该目录只登记 `meta.hidden` 的隐藏子页。

1. 在 `src/views/<page-name>/index.vue` 新建页面，使用 `general-layout`
2. 在「系统管理 > 国际化管理」添加中英文词条
3. 在「系统管理 > 查看菜单」登记组件路径，不要带 `src/views` 前缀
4. 在「系统管理 > 查看角色」把菜单绑到角色

连的是 Nest 且 `PREVIEW_MODE` 仍为 `true` 时，可以新建菜单，但不能把菜单绑到角色。绑定前改成 `false` 并重启后端。

## 其他命令

```bash
npm run build      # 生产构建
npm run lint       # ESLint
npm run test:mock  # mock 与工具函数测试
```

遇到问题可以添加官方小助手微信 `opentiny-official`。
