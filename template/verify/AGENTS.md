# Agent 约定

新建或修改 `web/src/views`、`web/src/components` 下的 Vue 组件时，同一次改动必须补齐对应的 Playwright 测试。只提交组件文件不算完成。

测试文件放在 `tests/e2e/<组件或页面名>.spec.ts`。登录、页面跳转、WebMCP 工具调用和 DOM 断言的写法见 `skills/tiny-pro-verify/SKILL.md`。

写完后运行：

```bash
pnpm exec playwright test tests/e2e/<组件或页面名>.spec.ts
```
