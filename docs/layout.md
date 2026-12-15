---
title: "布局"
---

# 布局

业务页用 `general-layout`（`web/src/layout/general-layout.vue`）包住内容，并显示面包屑。整站框架在 `default-layout.vue`：顶栏、侧边菜单、页签和页脚。

## 四种框架

`default-layout.vue` 里的 `myPattern` 由顶栏、菜单、页脚三个开关推导，默认是 `legend`（三个都打开）。

| 取值 | 顶栏 | 侧边菜单 | 页脚 |
| --- | --- | --- | --- |
| `legend` | 显示 | 显示 | 显示 |
| `simple` | 隐藏 | 显示 | 隐藏 |
| `fashion` | 显示 | 显示 | 隐藏 |
| `classic` | 显示 | 隐藏 | 显示 |

顶栏上的设置按钮用来打开全局设置。顶栏隐藏后，右下角的齿轮打开的是同一组设置。截图：

![布局设置](/images/set.png)

希望改动成为仓库里的默认值时，把复制出的配置写入 `web/src/config/settings.json`。`navbar`、`menu`、`footer` 等字段由 `src/store/modules/app` 读取。

## 页签

菜单页面打开后进入页签栏。右键或页签菜单可以关闭当前、关闭其他、关闭左侧、关闭右侧、关闭全部。实现位于 `default-layout.vue`，页签列表在 `src/store/modules/tabs.ts`。

## 页面内布局

内容区需要分栏时，使用 TinyVue 的 `tiny-container` 和 `tiny-layout`，不要再引入另一套布局库。
