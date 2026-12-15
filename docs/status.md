---
title: "状态管理"
---

# 状态管理

前端使用 Pinia 4。入口在 `web/src/store/index.ts`，`main.ts` 里通过 `app.use(store)` 注册。

```ts
import { createPinia } from 'pinia'
import useAppStore from './modules/app'
import useTabBarStore from './modules/tab-bar'
import { useTabStore } from './modules/tabs'
import useUserStore from './modules/user'

const pinia = createPinia()

export { useAppStore, useTabBarStore, useTabStore, useUserStore }
export default pinia
```

| 模块 | 文件 | 存放的内容 |
| --- | --- | --- |
| `app` | `store/modules/app` | 布局开关、主题名、全局设置是否打开。默认值来自 `src/config/settings.json` |
| `user` | `store/modules/user` | 登录用户、姓名、权限 |
| `tab-bar` / `tabs` | `store/modules/tab-bar`、`store/modules/tabs` | 已打开的页签 |
| 菜单 | `store/modules/router.ts` | 后端返回的菜单树 |
| 语言 | `store/modules/locales.ts` | 当前语言相关数据 |

在页面中：

```ts
import { useAppStore, useUserStore } from '@/store'

const appStore = useAppStore()
const userStore = useUserStore()

appStore.updateSettings({ navbar: true, footer: true })
```

登录态的 token 不放在 Pinia 里持久化，读写函数在 `src/utils/auth.ts`。菜单列表在路由守卫里拉取，不要在页面启动时再请求一次完整菜单树。
