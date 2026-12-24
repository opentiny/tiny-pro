---
title: "个性化主题"
---

# 个性化主题

顶栏提供主题切换，组件是 `web/src/components/theme/index.vue`，由 `web/src/components/navbar/index.vue` 引入。当前主题名记在 Pinia 的 `app` store（`themelist`），`web/src/hooks/useTheme.ts` 在启动时把它应用到 TinyVue 的 `TinyThemeTool`。

内置五套可直接切换的主题：

| 名称 | 标识 |
| --- | --- |
| 默认 | `default` |
| 糖蜜 | `peaches` |
| 紫罗兰 | `violet` |
| 深邃夜空 | `deepness` |
| 深色 | `dark` |

![主题切换](/images/theme.png)

选择后立即生效，并写入本地界面配置。深色主题会把 `app.theme` 设为 `dark`，其余为 `light`。

## 自定义颜色

色板在 `web/src/components/theme/type.ts`。变量前缀是 `tv-`，例如 `tv-base-color-brand-6`。新增一套主题时需要同时完成：

1. 在 `type.ts` 中增加并导出主题对象，例如 `export const OceanTheme = { data: ... }`。导出名要和保存到 `themelist` 的名称对应，`useTheme` 才能在刷新后恢复主题。
2. 在 `theme/index.vue` 的 `themeTitle` 数组中注册主题卡片，否则主题不会出现在选择器中。
3. 在 `change` 的切换逻辑中加入对应分支，应用主题并更新 `themelist`。

自定义品牌色也可以从顶栏的色块里选。这些色值同样定义在 `type.ts` 的 `SwitchlightColor` 和 `SwitchdarkColor` 中。

界面上的「复制配置」会把当前布局和主题选项复制出来，粘贴到 `web/src/config/settings.json` 后，才会成为项目的默认配置。只在页面上切换时，配置保存在浏览器本地。
