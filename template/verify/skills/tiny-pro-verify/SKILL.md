---
name: tiny-pro-verify
description: >-
  生成或修改 TinyPro 的 Vue 组件、页面时，必须同时补齐 Playwright 测试。
  在新建 web/src/views、web/src/components 下的 .vue 文件，或用户要求生成组件、页面时使用。
---

# TinyPro 验证

开发服务是 `http://localhost:3031/vue-pro`，账号 `admin@no-reply.com` / `admin`。

## 生成组件时必须补测试

创建或修改 `web/src/views/**/*.vue`、`web/src/components/**/*.vue` 时，同一轮改动里新增或更新：

`tests/e2e/<组件或页面名>.spec.ts`

页面已有对应用例时，改原文件，不要再加一份。用例至少包含：

1. 打开 `http://localhost:3031/vue-pro/login`，填入账号密码并点击「登录」，确认地址不再包含 `/login`。
2. 进入该组件所在路由。
3. 用 `getByRole` 或 `getByText` 断言组件上用户能看见的文案。文案必须来自刚写的模板，不要断言不存在的文字。
4. 组件在 `onMounted` 里调用了 `document.modelContext.registerTool` 时，先 `page.webmcp.tools()` 确认工具名，再 `page.webmcp.callTool`，然后断言调用后的 DOM。

页面工具随路由注册，离开页面后注销。`page.webmcp` 读取 `document.modelContext`。

```ts
import { expect, test } from '@playwright/test';

test('订单页展示订单标题', async ({ page }) => {
  await page.goto('http://localhost:3031/vue-pro/login');
  await page.locator('input').nth(0).fill('admin@no-reply.com');
  await page.locator('input').nth(1).fill('admin');
  await page.getByRole('button', { name: '登录' }).click();
  await expect(page).not.toHaveURL(/\/login/);

  await page.goto('http://localhost:3031/vue-pro/order');
  await expect(page.getByText('订单标题')).toBeVisible();
});
```

写完后执行 `pnpm exec playwright test tests/e2e/<组件或页面名>.spec.ts`。失败时先改组件或用例，直到这条用例通过。

如果页面还注册了工具，把工具名、参数和路由补进 `web/src/skills/tiny-pro-operator/SKILL.md`。浏览器里生效的是页面组件中的 `registerTool`。
