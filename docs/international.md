---
title: "国际化"
---

# 国际化

文案分两层。

**后台词条**用于菜单、面包屑和业务页。在「系统管理 > 国际化管理」维护，Key 使用 `模块::页面::元素`，例如 `menu.list`、`test::page::title`。语言目前为 `zhCN` 和 `enUS`。Nest 把词条存在数据库中；Spring Boot 的错误文案在 `resources/i18n`，业务词条同样通过管理接口维护。

**本地词条**用在登录页，也作为后台词条还没返回时的兜底。文件在 `web/src/locale`：

```text
src/locale
├── en-US/
├── zh-CN/
├── en-US.ts
├── zh-CN.ts
└── index.ts
```

`src/locale/index.ts` 用 `vue-i18n` 和 `@opentiny/vue-locale` 初始化，并把 `src/locales.json` 合并进 `zhCN`、`enUS`。当前语言记在 `localStorage` 的 `tiny-locale`。顶栏可以切换语言。

应用入口只负责安装这个实例：

```ts
import i18n from './locale'

app.use(i18n({ locale: localStorage.getItem('tiny-locale') }))
```

新增业务文案时，优先在后台加词条，页面里写 `$t('test::page::title')`。只有登录页、布局框架这类在菜单返回之前就要显示的文字，才改 `src/locale` 或 `src/locales.json`。改本地文件时，中文和英文一起补。

后端异常信息的翻译见 [后端指南](./back-end-guide) 的国际化一节。Nest 使用 `nestjs-i18n`，词条在 `i18n/zhCN` 和 `i18n/enUS`，回退语言是 `enUS`。
