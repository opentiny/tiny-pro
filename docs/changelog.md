---
title: "更新日志"
---

# 更新日志

## v2.0.0

`2026/12/10`

### Exciting New Features

- feat: back employee API with JPA service and paged query ([#290](https://github.com/opentiny/tiny-pro/pull/290))
- feat: add project and rich-text document APIs with demo data endpoints ([#295](https://github.com/opentiny/tiny-pro/pull/295))
- feat: upgrade the versions of front-end related software ([#294](https://github.com/opentiny/tiny-pro/pull/294))
- feat: add project create, update, and delete with reject on EditorController ([#296](https://github.com/opentiny/tiny-pro/pull/296))

### Bug Fixes

- fix: 修改发包构建报错 ([#288](https://github.com/opentiny/tiny-pro/pull/288))
- fix:update MenuData.json,sync menu ([#287](https://github.com/opentiny/tiny-pro/pull/287))
- fix: add backend mock debugging mode and modify page related mock interfaces and missing data ([#289](https://github.com/opentiny/tiny-pro/pull/289))
- fix: supplement backend interfaces and database data display ([#291](https://github.com/opentiny/tiny-pro/pull/291))
- fix: the robot-chat integration mode is optimized and the npm startup project is compatible. ([#293](https://github.com/opentiny/tiny-pro/pull/293))

### Other Changes

- ci: migrate npm publishing to OIDC ([#262](https://github.com/opentiny/tiny-pro/pull/262))
- docs: add contributor guides and create-page skill ([#297](https://github.com/opentiny/tiny-pro/pull/297))

## v1.5.0

`2026/11/10`

### Exciting New Features

- feat: allow create operation ([#177](https://github.com/opentiny/tiny-pro/pull/177))
- feat: add bind-menu-for-role mcp ([#187](https://github.com/opentiny/tiny-pro/pull/187))
- feat(tinyvue): 代码风格格式化、逻辑优化 ([#186](https://github.com/opentiny/tiny-pro/pull/186))
- feat: optimize add-menu mcp ([#188](https://github.com/opentiny/tiny-pro/pull/188))
- feat: add mcp tool: add-permission ([#190](https://github.com/opentiny/tiny-pro/pull/190))
- feat: add mcp tool: add-role ([#191](https://github.com/opentiny/tiny-pro/pull/191))
- feat: add mcp tool: add-user ([#192](https://github.com/opentiny/tiny-pro/pull/192))
- feat: add mcp tool: switch-router ([#194](https://github.com/opentiny/tiny-pro/pull/194))
- feat: add next-sdk web skills ([#195](https://github.com/opentiny/tiny-pro/pull/195))
- feat(nestJs): icon is optional ([#197](https://github.com/opentiny/tiny-pro/pull/197))
- feat: add remote connect ([#198](https://github.com/opentiny/tiny-pro/pull/198))
- feat: the packaged product does not add or remove variables ([#201](https://github.com/opentiny/tiny-pro/pull/201))
- feat: use webmcp-cli to intelligently transform the project ([#203](https://github.com/opentiny/tiny-pro/pull/203))
- feat: 升级next-sdk ([#226](https://github.com/opentiny/tiny-pro/pull/226))
- feat: delete https://opentiny.design/vue-pro ([#233](https://github.com/opentiny/tiny-pro/pull/233))
- feat: support github.io deploy without backend ([#237](https://github.com/opentiny/tiny-pro/pull/237))
- feat: modify the style of the left menu and modify the work page ([#243](https://github.com/opentiny/tiny-pro/pull/243))
- feat:  adding documentation with VitePress through docs ([#244](https://github.com/opentiny/tiny-pro/pull/244))
- feat: the tab bar supports closing other tabs ([#245](https://github.com/opentiny/tiny-pro/pull/245))
- feat: modify table data ([#249](https://github.com/opentiny/tiny-pro/pull/249))
- feat: The tiny-robot and tiny-editor are integrated into the CLI, and NestJS and SpringBoot can be selected ([#238](https://github.com/opentiny/tiny-pro/pull/238))
- feat:add application api,init application ([#268](https://github.com/opentiny/tiny-pro/pull/268))
- feat: modify and replace the icons in the menu bar ([#272](https://github.com/opentiny/tiny-pro/pull/272))
- feat: tiny pro Backend springboot ([#265](https://github.com/opentiny/tiny-pro/pull/265))
- feat: Modify the /user/data interface and optimize style issues ([#279](https://github.com/opentiny/tiny-pro/pull/279))
- feat: the advanced list page is added and the details page is adjusted ([#278](https://github.com/opentiny/tiny-pro/pull/278))
- feat: optimize style issues ([#282](https://github.com/opentiny/tiny-pro/pull/282))
- feat: 修改java查询表格接口 ([#283](https://github.com/opentiny/tiny-pro/pull/283))
- feat: java增加修改列表的接口 ([#284](https://github.com/opentiny/tiny-pro/pull/284))
- feat: add an interface for modifying Java lists ([#285](https://github.com/opentiny/tiny-pro/pull/285))

### Bug Fixes

- fix: eslint error ([#179](https://github.com/opentiny/tiny-pro/pull/179))
- fix(tinyvue): `defineProps、defineExpose` 是一个编译器宏，不再需要导入。 ([#180](https://github.com/opentiny/tiny-pro/pull/180))
- fix: 修复 GitHub actiosn BackEnd UnitTest 执行失败 ([#182](https://github.com/opentiny/tiny-pro/pull/182))
- fix(tinyvue): 修复因替换到 @antfu/eslint-config 导致的 bug ([#184](https://github.com/opentiny/tiny-pro/pull/184))
- fix: resolving console warnings and errors ([#225](https://github.com/opentiny/tiny-pro/pull/225))
- fix: 解决合并冲突并修复高级表单 hasActiveRow 崩溃 ([#234](https://github.com/opentiny/tiny-pro/pull/234))
- fix: theme switching position adjustment ([#275](https://github.com/opentiny/tiny-pro/pull/275))
- fix: update the monitoring page display ([#273](https://github.com/opentiny/tiny-pro/pull/273))
- fix: rich text formatting page design and interaction modifications ([#271](https://github.com/opentiny/tiny-pro/pull/271))
- fix: updating errors in form and table interfaces, and optimizing issues related to rich text ([#281](https://github.com/opentiny/tiny-pro/pull/281))

### Other Changes

- ci: fix publish workflow, using actions/upload-artifact@v4 will ingore .xx files ([#173](https://github.com/opentiny/tiny-pro/pull/173))
- chore: add images ([#174](https://github.com/opentiny/tiny-pro/pull/174))
- docs: update README ([#175](https://github.com/opentiny/tiny-pro/pull/175))
- refactor: data init ([#178](https://github.com/opentiny/tiny-pro/pull/178))
- style(tinyvue): 代码风格统一使用 @antfu/eslint-config 替换旧的 eslint 配置 ([#181](https://github.com/opentiny/tiny-pro/pull/181))
- docs: add vaebe as a contributor for code ([#183](https://github.com/opentiny/tiny-pro/pull/183))
- perf(token): optimize lock and imple reentrancy ([#189](https://github.com/opentiny/tiny-pro/pull/189))
- ci: add deploy-github ([#193](https://github.com/opentiny/tiny-pro/pull/193))
- ci: update *-test.yaml ([#196](https://github.com/opentiny/tiny-pro/pull/196))

## v1.4.0

`2026/01/10`

### Exciting New Features

- feat: add mobile responsiveness ([#80](https://github.com/opentiny/tiny-pro/pull/80))
- feat: enhance mobile responsiveness and layout ([#106](https://github.com/opentiny/tiny-pro/pull/106))
- feat: 新增token接口 ([#109](https://github.com/opentiny/tiny-pro/pull/109))
- feat: 新增低代码模版 ([#111](https://github.com/opentiny/tiny-pro/pull/111))
- feat: 低代码设计器插件 ([#116](https://github.com/opentiny/tiny-pro/pull/116))
- feat: add health-check and logger ([#119](https://github.com/opentiny/tiny-pro/pull/119))
- feat: update web ([#120](https://github.com/opentiny/tiny-pro/pull/120))
- feat: 修改配置 ([#115](https://github.com/opentiny/tiny-pro/pull/115))
- feat: remove cloud ([#122](https://github.com/opentiny/tiny-pro/pull/122))
- feat: 修复vite代理问题 ([#131](https://github.com/opentiny/tiny-pro/pull/131))
- feat(nestjs): device limit ([#139](https://github.com/opentiny/tiny-pro/pull/139))
- feat: add reject request flag ([#146](https://github.com/opentiny/tiny-pro/pull/146))
- feat(nest.js/auth): add refreshToken api ([#147](https://github.com/opentiny/tiny-pro/pull/147))
- feat: redis app install lock ([#155](https://github.com/opentiny/tiny-pro/pull/155))
- feat(nest.js): add lock for auth service ([#159](https://github.com/opentiny/tiny-pro/pull/159))
- feat:设计器支持上传到obs桶 ([#170](https://github.com/opentiny/tiny-pro/pull/170))
- feat: add @opentiny/next-sdk ([#165](https://github.com/opentiny/tiny-pro/pull/165))

### Bug Fixes

- fix:历史记录功能恢复 ([#98](https://github.com/opentiny/tiny-pro/pull/98))
- fix: fix tabs style ([#100](https://github.com/opentiny/tiny-pro/pull/100))
- fix(web): role table pager ([#97](https://github.com/opentiny/tiny-pro/pull/97))
- fix(web): role filter ([#99](https://github.com/opentiny/tiny-pro/pull/99))
- fix: fix unocss presetAttributify invalid after built ([#121](https://github.com/opentiny/tiny-pro/pull/121))
- fix: fix charts uninstall error ([#140](https://github.com/opentiny/tiny-pro/pull/140))
- fix: fix @opentiny/vue deps version conflict ([#141](https://github.com/opentiny/tiny-pro/pull/141))
- fix(nest.js): add lose migrations ([#142](https://github.com/opentiny/tiny-pro/pull/142))
- fix: fix deploy obs ([#153](https://github.com/opentiny/tiny-pro/pull/153))
- fix: fix auto publish error ([#158](https://github.com/opentiny/tiny-pro/pull/158))
- fix: fix deploy obs ([#160](https://github.com/opentiny/tiny-pro/pull/160))
- fix: fix nestjs deploy error ([#161](https://github.com/opentiny/tiny-pro/pull/161))
- fix: fix user center style error ([#163](https://github.com/opentiny/tiny-pro/pull/163))
- fix: frontend environment variable type error ([#164](https://github.com/opentiny/tiny-pro/pull/164))

### Other Changes

- 修改登录接口、i18 模块和 permission 模块所有数据结构 ([#69](https://github.com/opentiny/tiny-pro/pull/69))
- 实现了对于User用户Menu菜单Mock数据结构修改和展示，目前已经和前端适配，并且进行了初次的校验过程 ([#73](https://github.com/opentiny/tiny-pro/pull/73))
- 修改角色模块错误 ([#79](https://github.com/opentiny/tiny-pro/pull/79))
- 解决reject的错误 ([#82](https://github.com/opentiny/tiny-pro/pull/82))
- 给初始化加springboot项目的初始化 ([#85](https://github.com/opentiny/tiny-pro/pull/85))
- 对于参数校验失败返回的异常处理 ([#86](https://github.com/opentiny/tiny-pro/pull/86))
- 修复了因为初始化权限不全，以及权限限制不对的问题 ([#88](https://github.com/opentiny/tiny-pro/pull/88))
- 全局异常捕获 ([#93](https://github.com/opentiny/tiny-pro/pull/93))
- 全局异常参数的修改 ([#96](https://github.com/opentiny/tiny-pro/pull/96))
- 添加新的i18数据 ([#102](https://github.com/opentiny/tiny-pro/pull/102))
- mock数据的修改 ([#103](https://github.com/opentiny/tiny-pro/pull/103))
- SpringTest测试代码 ([#104](https://github.com/opentiny/tiny-pro/pull/104))
- 修改权限和角色删除问题 ([#105](https://github.com/opentiny/tiny-pro/pull/105))
- 文档修改 ([#117](https://github.com/opentiny/tiny-pro/pull/117))
- test: add end-to-end tests for mobile adaptation ([#113](https://github.com/opentiny/tiny-pro/pull/113))
- chore: 删除插件源码 ([#129](https://github.com/opentiny/tiny-pro/pull/129))
- docs: add mobile adaptation documentation ([#114](https://github.com/opentiny/tiny-pro/pull/114), [#130](https://github.com/opentiny/tiny-pro/pull/130))
- 最后一次修改 ([#118](https://github.com/opentiny/tiny-pro/pull/118), [#128](https://github.com/opentiny/tiny-pro/pull/128))
- docs: add env table ([#132](https://github.com/opentiny/tiny-pro/pull/132))
- docs: update README ([#133](https://github.com/opentiny/tiny-pro/pull/133))
- chore: add card-list icons ([#134](https://github.com/opentiny/tiny-pro/pull/134))
- docs: add zhaoxiaofeng876 as a contributor for code ([#138](https://github.com/opentiny/tiny-pro/pull/138))
- docs: migrate docs ([#145](https://github.com/opentiny/tiny-pro/pull/145))
- ci: add deploy obs ([#152](https://github.com/opentiny/tiny-pro/pull/152))
- ci: docker ci ([#150](https://github.com/opentiny/tiny-pro/pull/150))
- doc: api doc by swagger ([#154](https://github.com/opentiny/tiny-pro/pull/154))
- Add Advanced Form ([#149](https://github.com/opentiny/tiny-pro/pull/149))
- ci: split deploy-obs to build and deploy ([#156](https://github.com/opentiny/tiny-pro/pull/156))
- ci: add auto publish ([#157](https://github.com/opentiny/tiny-pro/pull/157))
- doc(CONTRIBUTING): how to flushdb ([#167](https://github.com/opentiny/tiny-pro/pull/167))

## v1.3.0

`2025/08/29`

### Exciting New Features

- feat: import unocss and add menu collapse ([#17](https://github.com/opentiny/tiny-pro/pull/17))
- feat: replace echarts to tiny-charts ([#21](https://github.com/opentiny/tiny-pro/pull/21), [#29](https://github.com/opentiny/tiny-pro/pull/29))
- feat: replace menu icons to @opentiny/icons ([#19](https://github.com/opentiny/tiny-pro/pull/19), [#36](https://github.com/opentiny/tiny-pro/pull/36))
- feat: Optimize the internationalization management page ([#42](https://github.com/opentiny/tiny-pro/pull/42))
- feat: adapt to the new style of workbench ([#38](https://github.com/opentiny/tiny-pro/pull/38))
- feat: Optimize the menu Role Permission page ([#43](https://github.com/opentiny/tiny-pro/pull/43))
- feat(nestjs): migration ([#44](https://github.com/opentiny/tiny-pro/pull/44))
- feat: change the style of the home page and menu page ([#51](https://github.com/opentiny/tiny-pro/pull/51))
- feat: Optimize the query table page, add corresponding functions, and modify the overall margin layout of Pro ([#50](https://github.com/opentiny/tiny-pro/pull/50))
- feat: 监控页样式修改和解决初始化问题 ([#60](https://github.com/opentiny/tiny-pro/pull/60))
- feat: 解决查看菜单下级不能展开的问题 ([#63](https://github.com/opentiny/tiny-pro/pull/63))

### Bug Fixes

- fix: add .env.example ([#15](https://github.com/opentiny/tiny-pro/pull/15))
- fix: change MYSQL_DATABASE in the docker-compose.yml ([#23](https://github.com/opentiny/tiny-pro/pull/23))
- fix: test failed in the unit-test.yaml github action ([#24](https://github.com/opentiny/tiny-pro/pull/24))
- fix: copySettings ([#18](https://github.com/opentiny/tiny-pro/pull/18), [#28](https://github.com/opentiny/tiny-pro/pull/28))
- fix: fix the installation error caused by unconfigured vite and @vitejs/plugin-vue versions ([#34](https://github.com/opentiny/tiny-pro/pull/34))
- fix: Optimize the user management interface based on the design draft ([#39](https://github.com/opentiny/tiny-pro/pull/39))
- fix:ui检视意见修改 ([#48](https://github.com/opentiny/tiny-pro/pull/48))
- fix: 根据意见修改页面查询表格、用户管理、国际化管理页面 ([#59](https://github.com/opentiny/tiny-pro/pull/59))
- fix:修复刷新后表单数据丢失导致校验报错 ([#58](https://github.com/opentiny/tiny-pro/pull/58))
- fix:表单校验以及分页条目修改 ([#61](https://github.com/opentiny/tiny-pro/pull/61))
- fix: 表格和弹出框优化 ([#62](https://github.com/opentiny/tiny-pro/pull/62))
- fix:i18n ([#70](https://github.com/opentiny/tiny-pro/pull/70))
- fix(web): data struct ([#76](https://github.com/opentiny/tiny-pro/pull/76))
- fix(web): select change ([#81](https://github.com/opentiny/tiny-pro/pull/81))
- fix(tiny-pro): if role id is undefined will send empty array not [null] ([#83](https://github.com/opentiny/tiny-pro/pull/83))
- fix(nestJS): added lost permissions ([#89](https://github.com/opentiny/tiny-pro/pull/89))
- fix(web): if not batch-remove should not display i18n or user batch-remove button ([#90](https://github.com/opentiny/tiny-pro/pull/90))

### Other Changes

- docs: add contributing doc ([#25](https://github.com/opentiny/tiny-pro/pull/25))
- docs: add hu-qi as a contributor for code ([#30](https://github.com/opentiny/tiny-pro/pull/30))
- docs: add kagol as a contributor for code ([#31](https://github.com/opentiny/tiny-pro/pull/31))
- docs: add GaoNeng-wWw as a contributor for code ([#32](https://github.com/opentiny/tiny-pro/pull/32))
- docs: add discreted66 as a contributor for code ([#33](https://github.com/opentiny/tiny-pro/pull/33))
- docs: add zzcr as a contributor for code ([#35](https://github.com/opentiny/tiny-pro/pull/35))
- 界面优化 ([#41](https://github.com/opentiny/tiny-pro/pull/41))
- style: remove console.log ([#57](https://github.com/opentiny/tiny-pro/pull/57))
- chore: add `--no-frozen-lockfile` ([#91](https://github.com/opentiny/tiny-pro/pull/91))

## v1.2.0

`2025/04/10`

### Exciting New Features

- feat:优化表格搜索功能 ([#8](https://github.com/opentiny/tiny-pro/pull/8))

### Bug Fixes

- fix(ci): unit test coverage ([#9](https://github.com/opentiny/tiny-pro/pull/9))
- fix:还原缺失国际化 ([#13](https://github.com/opentiny/tiny-pro/pull/13))

### Other Changes

- docs: update README ([#4](https://github.com/opentiny/tiny-pro/pull/4))
- test: unit test ([#5](https://github.com/opentiny/tiny-pro/pull/5))
- ci: add issue-template/pr-template/auto-labeler/auto-release ([#11](https://github.com/opentiny/tiny-pro/pull/11))
- docs: add backend design docs ([#12](https://github.com/opentiny/tiny-pro/pull/12))

## v1.1.4

`2025/03/31`

### Bug Fixes

- fix: adjust nestjs directory and remove tinyng ([#1](https://github.com/opentiny/tiny-pro/pull/1))
- fix: fix build error ([#2](https://github.com/opentiny/tiny-pro/pull/2))

## v1.0.15

- fix: 修复体验类问题5个

## v1.0.14

- fix: 修复vue模板不能正常启动的问题
- fix: 菜单是否显示优化
- fix: 优化国际化词条

## v1.0.2

- feat: 清理vue模板冗余的文件

## v1.0.0

- feat: 初始化项目
