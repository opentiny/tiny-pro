# TinyPro 低代码设计器

勾选「集成低代码设计器」后，`tiny init pro` 会生成本目录，目录名为 `lowcode-designer`。它基于 TinyEngine，默认端口 `8090`。

在本目录安装依赖并启动：

```bash
pnpm i
pnpm dev
```

`pnpm dev` 会同时启动设计器页面和 TinyEngine 的 mock 服务。浏览器访问 [http://localhost:8090](http://localhost:8090)。

前端通过 `web/dev.env` 里的两个变量接入：

- `VITE_LOWCODE_DESIGNER_ENABLED=true` 时，顶栏显示设计器入口
- `VITE_LOWCODE_DESIGNER_URL` 默认是 `http://localhost:8090`

设计器部署在域名根路径时，生产构建直接执行 `pnpm build`。若部署在 `/designer/` 等子路径，先在 `lowcode-designer/env/.env.production` 中设置：

```env
VITE_DESIGNER_BASE=/designer/
```

再执行 `pnpm build`，否则静态资源仍会从域名根路径加载。

部署设计器后，在构建前端之前，通过 CI 或命令行构建环境把 `VITE_LOWCODE_DESIGNER_URL` 设置为设计器的实际部署地址，再到 `web` 目录执行生产构建。前端生产配置不会读取 `web/.env.production` 中的该变量，也不要沿用默认的 `http://localhost:8090`。

设计器是独立的 Node 子包，和 `web` 一样参与生成项目根目录的工作区。不使用设计器时，初始化不要勾选该项。
