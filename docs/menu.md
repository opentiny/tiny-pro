---
title: "路由与菜单"
---

# 路由和菜单

登录之后，前端拿到当前角色的菜单树，由 `web/src/router/guard/menu.ts` 里的 `flushRouter` 挂到名为 `root` 的布局路由上。侧边栏显示的就是这棵菜单树。

菜单项里的 `component` 是相对于 `src/views` 的路径，例如 `list/search-table/index.vue`。文件不存在时，该菜单会打开内置的 404 页面。`url` 是路由路径，`locale` 是国际化词条 Key，`customIcon` 是 TinyVue 图标名，`order` 越大越靠上。

因此，新增一个会出现在左侧的页面，应走 [新增页面](./newpage)：创建 `src/views` 下的组件，在「系统管理」里登记词条和菜单，再绑定到角色。不要把业务菜单写进 `src/router/routes/modules`。

## 静态路由只保留框架页面

`src/router/constant.ts` 注册这些路由：

- `/` 重定向到登录页
- 登录页，`requiresAuth` 为 `false`
- 名为 `root` 的布局容器，业务菜单作为它的子路由动态挂上
- 预览页、重定向页
- 兜底 404，避免菜单还没返回时出现找不到路由的报错

页面地址都带 `import.meta.env.VITE_CONTEXT`，默认 `/vue-pro/`。

## 隐藏子页面

`src/router/routes/modules/*.ts` 仍会被加载，但只有 `meta.hidden: true` 的子路由会通过 `registerHiddenSubRoutes` 挂到已经存在的菜单路由下。富文本的创作页、协同页用的就是这种方式：它们不出现在侧边栏，只能从菜单页内部跳转。

新增普通页面时，不要往这些文件里加侧边栏项。模块文件里其余未标记 `hidden` 的路由不会成为侧边栏。

## 页签

打开的菜单会出现在顶栏页签中。页签上可以关闭当前、关闭其他、关闭左侧、关闭右侧和关闭全部。状态在 Pinia 的 `tabs` 模块。

## 面包屑

页面使用 `general-layout`，通过 `breadcrumb` 传入词条 Key：

```html
<general-layout :breadcrumb="['test::page::title']">
  <!-- 页面内容 -->
</general-layout>
```

`src/components/breadcrumb` 用 `tiny-breadcrumb` 渲染这些 Key。词条来自后台国际化数据，本地 `src/locale` 只作为兜底。
