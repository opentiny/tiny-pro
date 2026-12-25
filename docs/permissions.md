---
title: "权限控制"
---

# 权限控制

权限由后端保存，前端按登录用户的权限决定菜单和按钮是否出现。

- 菜单：角色绑定了哪些菜单，侧边栏就显示哪些。见 [路由与菜单](./menu)
- 接口：Nest 使用 `@Permission('模块::操作')`。未加该装饰器的接口，登录后即可访问。未登录的接口另加 `@Public()`
- 按钮和区块：模板上使用 `v-permission`，取值和后端权限名一致，例如 `test::page::double::text`

超级权限名是 `*`。拥有该权限的已登录用户可以访问受保护接口。默认管理员具备这一权限。

用 Nest 做下面的绑定时，先把 `PREVIEW_MODE` 改为 `false` 并重启。默认的 `true` 允许新建权限、角色和用户，但不允许修改、删除，也不允许把菜单绑到角色上。Spring Boot 的 `REJECT_START` 默认为 `false`，这些操作不会被拦住。

## 让某个元素只对部分角色可见

沿用 [前端指南](./front-end-guide) 里的测试页。

1. 打开「系统管理 > 查看权限」，添加权限 `test::page::double::text`
2. 打开「系统管理 > 查看角色」，新建角色，不要勾选这个权限
3. 把测试页菜单绑定给该角色，并新建一个使用该角色的用户
4. 在页面上为对应元素加上指令：

```html
<p v-permission="'test::page::double::text'">Count * 2 = {{ double }}</p>
```

用新用户登录后，这段文字不显示。管理员登录后仍然显示。

![测试用户看不到受控文字](/images/权限绑定展示.png)

指令实现在 `web/src/directive`。权限数据来自登录后的用户信息，不是在路由的 `meta.roles` 里写死。

## 接口侧

Nest 控制器示例：

```ts
@Controller('/policy')
export class PolicyController {
  @Get('/list')
  @Permission('policy::get::list')
  async getPolicies() {}

  @Get('/')
  @Public()
  async getPolicy() {}
}
```

`GET /policy/list` 要求已登录且角色拥有 `policy::get::list`：没有有效 token 时返回 401，已登录但缺少该权限时返回 403。`GET /policy` 不需要登录。把 `@Public()` 放在控制器类上时，该类的接口都跳过登录校验。

Spring Boot 使用同一套菜单、角色和权限数据，登录接口为 `POST /auth/login`。
