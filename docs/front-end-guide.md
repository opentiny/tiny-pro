---
title: "前端指南"
---

# 前端指南

---

本文假定你已经了解 Vue 3。示例是 `tiny init pro` 生成的项目，前端在 `web` 目录。Vite 项目可以先按 [快速上手](./quick-start) 用 `pnpm start:mock` 只看页面。要把新菜单绑到角色并保存下来，再启动 Nest.js 或 Spring Boot。

用 Nest 跟着做时，先把 `PREVIEW_MODE` 改为 `false` 再重启。默认值 `true` 会拒绝绑定菜单，也会拒绝修改或删除已有的菜单、权限和用户。新建词条、菜单、角色和权限仍然可以保存。

## 页面开发

### 第一步、新建页面

首先我们在`tiny-pro/web/src/views`下新建一个`test-page`目录, 该目录下只有一个`index.vue`文件。目录结构如下图所示

```
web
  src
    views
      test-page
        index.vue
```

```html
<!-- index.vue -->
<template>
    <p>hello world</p>
</template>
```

### 第二步、创建国际化词条

点击 `系统管理 > 国际化管理` 打开国际化管理页面。在 `系统管理 > 国际化管理` 页面中单击 `增加词条` 按钮。弹出modal应如下所示

![新增词条对话框](/images/点击添加词条.png)

在该modal中，我们将词条Key定义为了`test::page::title`, 词条内容为 `测试页面`。 点击 `词条语言` 下的下拉框，选择`zhCN`(简体中文)

![词条语言下拉框选择 zhCN](/images/选择语言.png)

选择好语言后单击 `添加词条` 按钮即可成功将Key 为 `test::page::title` 的简体中文国际化词条添加到数据库中。

### 第三步、绑定菜单

点击`系统管理 > 查看菜单`打开菜单管理页面, 在 `系统管理 > 查看菜单` 中点击 `添加菜单`

![添加菜单对话框填写测试页面](/images/添加菜单.png)

- 名称
  - 这里一般为英文, 在开发的时候对应的是该路由的id
- 优先级
  - 在菜单中排列的优先级，优先级越高越靠近上方(浏览器顶部)
- 父级菜单
  - 如果设置了父级菜单，则会作为父级菜单的子集
- 图标
  - 菜单中的图标，必选
- 组件
  - 组件名称，在该实例中是`test-page/index.vue`。填写该表单项的时候不能包含`src/views`前缀!
- 国际化
  - 菜单的国际化文本

点击 `确认` 按钮后, `Modal`会自动关闭。

![角色绑定菜单时勾选测试页面](/images/绑定菜单.png)

点击 `系统管理 > 查看角色` 来到角色管理页面

点击`绑定菜单`按钮，本实例将菜单绑定到了 `admin` 角色。勾选`测试页面`后，单击`确认修改`按钮后，在左侧菜单便会出现测试页面菜单项。这一步会更新角色，Nest 在 `PREVIEW_MODE=true` 时会拒绝。

![左侧菜单出现中文测试页面](/images/左侧测试页面%20-%20中文.png)


### 第四步、正式开发

现在单击 `测试页面` 菜单项会发现只有一个银色的 `hello-world` 字样。接下来我们进入正式开发阶段。

我们将在页面中添加一个一级标题，一个按钮，与**两行**文本，点击按钮后，第一行文本自增，第二行文本会在自增的基础上*2. 请将`tiny-pro/web/src/views/test-page/index.vue`替换为如下代码

```html
<script lang="ts" setup>
import GeneralLayout from '@/layout/general-layout.vue';
import {Button as TinyButton} from '@opentiny/vue';
import { useUserStore } from '@/store';
import {ref, computed} from 'vue';

const count = ref(0);
const incr = () => {
    count.value +=1;
}
const double = computed(() => count.value * 2);
const userStore = useUserStore();
const userName = computed(() => userStore.name);
</script>

<template>
    <general-layout :breadcrumb="['test::page::title']">
        <h1> Hi {{ userName }} !</h1>
        <tiny-button @click="incr">
            Click me
        </tiny-button>
        <p>Count: {{ count }}</p>
        <p>Count * 2 = {{ double }}</p>
    </general-layout>
</template>
```

最终效果如下

![测试页面显示标题、按钮和计数文本](/images/最终页面效果.png)

## 权限管理

本章将会进行组件级别的权限管理。我们依然沿用上一章的测试页面。这一章我们将创建一个`test-role`角色，绑定给一个`test`用户。并且在测试页面中，为`Count * 2`这个元素增加一个`test::page::double::text`权限，并且我们并不给`test-role`用户绑定该权限。

### 新增权限

请点击 `系统管理 > 查看权限` 来到权限管理页面。在 `系统管理 > 查看权限` 页面中单击 `添加权限` 按钮。并按照图示填写信息

![添加权限对话框填写 test::page::double::text](/images/新增权限.png)

单击 `确认` 按钮后上方会出现 `表单提交成功` 字样。表明权限已经成功添加到了数据库中。接下里我们需要新增角色

### 新增角色


点击 `系统管理 > 查看角色` 来到角色管理页面。在角色管理页面中点击 `添加角色` 按钮。并按照图示填写信息

![添加角色对话框，未勾选 double 文本权限](/images/绑定权限.png)

注意！一定不要拥有**test::page::double::text**权限！！

点击 `确认` 后, 弹出框将会自动关闭. 接下来我们需要创建用户

### 新增用户

点击 `系统管理 > 查看用户`来到用户管理页面。在用户管理页面中点击 `添加用户` 按钮。并按照图示填写信息

![添加用户对话框填写测试用户](/images/添加角色完全体.png)

之后我们需要为`test-role`角色来绑定菜单，我们可以只绑定一个`测试页面`菜单

![为测试角色只绑定测试页面菜单](/images/为测试用户绑定菜单.png)

### 修改页面

现在我们来到`tiny-pro/web/src/views/test-page/index.vue`中，将文件中的代码替换为如下代码

```html
<script lang="ts" setup>
import GeneralLayout from '@/layout/general-layout.vue';
import {Button as TinyButton} from '@opentiny/vue';
import { useUserStore } from '@/store';
import {ref, computed} from 'vue';

const count = ref(0);
const incr = () => {
    count.value +=1;
}
const double = computed(() => count.value * 2);
const userStore = useUserStore();
const userName = computed(() => userStore.name);
</script>

<template>
    <general-layout :breadcrumb="['test::page::title']">
        <h1> Hi {{ userName }} !</h1>
        <tiny-button @click="incr">
            Click me
        </tiny-button>
        <p>Count: {{ count }}</p>
        <p v-permission="'test::page::double::text'">Count * 2 = {{ double }}</p>
    </general-layout>
</template>
```

### 登陆测试用户

点击提交后，弹窗将会自动关闭。现在将鼠标放到右上角头像上，在弹出框中选择 `退出登录`。按照下图是输入信息

![使用测试账号登录](/images/测试用户登录.png)

因为我们只给`test-role`绑定了一个`测试页面`的路由，所以会跳转到测试页面，可以发现原本要出现的`Count * 2`如今已经不存在了。

![测试用户页面中不显示 Count * 2](/images/权限绑定展示.png)

## 遇到困难?

加官方小助手微信 opentiny-official，加入技术交流群

## 环境变量

环境变量以 `VITE_` 为前缀，主要写在 `web/dev.env`。协作编辑需要按运行模式分别配置：

- 开发模式读取 `web/.env.development`，它的 `VITE_COLLAB_WEBSOCKET_URL` 优先于 `web/.env`。模板默认指向 Yjs 公共演示服务，内容会发送到第三方服务器，只能用于本地体验。开发真实文档前，应在该文件中改成自建的 `y-websocket` 地址。
- 生产构建在 `web/.env.production` 或 CI 环境变量中设置自建的 `VITE_COLLAB_WEBSOCKET_URL`，不要使用公共演示服务。

| 名称 | 说明 |
| --- | --- |
| `VITE_CONTEXT` | 路由前缀，默认 `/vue-pro/` |
| `VITE_BASE_API` | 接口前缀，默认 `/api` |
| `VITE_SERVER_HOST` | 开发时代理的后端地址，默认 `http://127.0.0.1:3000` |
| `VITE_USE_MOCK` | `true` 时请求发到前端 mock（8848）。连接真实后端或 Nest mock 时为 `false` |
| `VITE_MOCK_HOST` | 前端 mock 地址，默认 `http://127.0.0.1:8848` |
| `VITE_MOCK_IGNORE` | 英文逗号分隔的完整 URL。命中后只把前缀改写成 `/api/v1`，不会单独换一台服务器。示例里的 `/api/user/login` 已对不上当前登录地址 `/api/auth/login` |
| `VITE_MOCK_SERVER_HOST` | 后端 mock 路径片段，默认 `/mock` |
| `VITE_MOCK_LOGIN_ENABLED` | 仅前端项目为 `true`，登录不请求后端 |
| `VITE_TINY_EDITOR_ENABLED` | 是否启用 TinyEditor 富文本 |
| `VITE_LOWCODE_DESIGNER_ENABLED` | 是否显示低代码设计器入口 |
| `VITE_LOWCODE_DESIGNER_URL` | 设计器地址，开发环境默认 `http://localhost:8090` |
| `VITE_COLLAB_WEBSOCKET_URL` | 协同编辑的 `y-websocket` 地址。开发与生产分别在对应模式的环境文件中配置 |
| `VITE_OUT_DIR` | 构建产物目录，相对于执行命令时的目录 |
| `VITE_ALIYUN_DASHSCOPE_KEY` / `VITE_DEEPSEEK_API_KEY` | 集成 TinyRobot 后，在 `web/.env` 中填写其一 |


## 常见问题

### 前端跨域问题如何解决

对于开发环境来说，可以直接修改`dev-server`的`proxy`. 例如`vite`工具的`server.proxy`

### 代码无法提交

您可以选择移除husky或根据[Angular 规范](https://zj-git-guide.readthedocs.io/zh-cn/latest/message/Angular%E6%8F%90%E4%BA%A4%E4%BF%A1%E6%81%AF%E8%A7%84%E8%8C%83/)书写commit信息

### 页面部署后刷新404

请移步[Vue Router服务器部署指南](https://router.vuejs.org/guide/essentials/history-mode.html#Example-Server-Configurations)
