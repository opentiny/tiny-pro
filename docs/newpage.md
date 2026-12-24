---
title: "新增页面"
---

# 新增页面

左侧菜单来自后台下发的菜单，不需要手写路由。下面以新增「测试页面」为例。页面放在生成项目的 `web/src/views` 下，后文省略 `web/`。

如果用的是 Nest，并且 `PREVIEW_MODE` 仍是默认的 `true`，新建词条和菜单可以保存，但把菜单绑到角色时会被拒绝。绑定前把它改成 `false` 并重启后端。如果只用前端 8848 的 Mock，这些修改保存在该进程的内存里，重启 Mock 后会回到初始数据。

## 创建页面

在 `src/views/test-page/index.vue` 新建页面。目录使用 kebab-case。只被本页使用的组件放在 `src/views/test-page/components/`。

```html
<script lang="ts" setup>
import GeneralLayout from '@/layout/general-layout.vue'
</script>

<template>
  <general-layout :breadcrumb="['test::page::title']">
    <p>hello world</p>
  </general-layout>
</template>
```

页面文案使用 `$t()`，不要写死中文。接口放在 `src/api/`，沿用已有的 axios 实例。

## 添加国际化词条

打开「系统管理 > 国际化管理」，点击「增加词条」。

- Key：`test::page::title`，格式是 `模块::页面::元素`
- 内容：测试页面
- 语言：分别添加 zhCN 和 enUS

![新增词条对话框](/images/点击添加词条.png)

## 登记菜单

打开「系统管理 > 查看菜单」，点击「添加菜单」。

![添加菜单对话框](/images/添加菜单.png)

| 字段 | 填写 |
| --- | --- |
| 名称 | 英文标识，作为路由 id，例如 `test-page` |
| 优先级 | 数值越大，菜单越靠上 |
| 父级菜单 | 需要作为子菜单时再填 |
| 图标 | 必选 |
| 组件 | `test-page/index.vue`。不要加 `src/views` 前缀 |
| 路径 | 例如 `/test-page` |
| 国际化 | `test::page::title` |

## 绑定角色

打开「系统管理 > 查看角色」，对目标角色（例如 admin）点击「绑定菜单」，勾选「测试页面」后确认。未绑定角色的菜单不会出现在左侧。

![绑定菜单](/images/绑定菜单.png)

重新进入或刷新后，左侧会出现该菜单。点击后应看到页面内容，而不是 404。若是 404，优先检查组件路径是否和 `src/views` 下的文件一致。

按钮是否显示由 `v-permission` 控制，步骤见 [权限控制](./permissions)。完整的页面开发示例见 [前端指南](./front-end-guide)。
