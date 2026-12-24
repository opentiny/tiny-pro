# TinyPro Spring Boot

本目录是 TinyPro 的 Spring Boot 后端，默认端口 `3000`，启动类 `com.TinyPro.TinyProApplication`。`tiny init pro` 选择 Spring Boot 并填写数据库后，连接信息在 `src/main/resources/application-local.properties`。

本地启动需要 JDK 17、Maven 3.9+、MySQL 8 和 Redis。只用 Docker 时，本机不必单独安装 Java 和数据库。

## 本地启动

创建空库。库名要和 `application-local.properties` 里的 JDBC 地址一致，源码模板的本地配置默认使用 `login`：

```sql
CREATE DATABASE login
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

启动前设置环境变量。PowerShell：

```powershell
$env:MYSQL_USERNAME = "root"
$env:MYSQL_PASSWORD = "你的MySQL密码"
$env:REDIS_HOST = "localhost"
$env:JWT_SECRET = "change-this-jwt-secret"
```

`JWT_SECRET` 至少 8 个字符。使用 AI 对话时再设置 `LLM_API_KEY`。变量说明见 `PROFILE-CONFIG.md`。

是否拒绝写入由 `REJECT_START` 控制，默认 `false`，绑定菜单和保存演示数据都可以进行。设为 `true` 后，这些写操作会被拒绝。

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

Flyway 会执行 `src/main/resources/db/migration` 下的脚本，然后初始化权限、菜单、语言、应用和编辑器数据。空库上的默认管理员：

```text
邮箱：admin@no-reply.com
密码：admin
```

已有数据的库不会在重启时重新创建这名管理员。

```bash
curl http://localhost:3000/healthCheck
```

返回 `success` 即表示进程已就绪。设置 `ENABLE_SWAGGER=true` 后可访问 `http://localhost:3000/swagger-ui.html`。

## 和前端一起用

Vite 前端在生成项目的根目录执行 `pnpm dev` 或 `npm run dev`。Webpack、Rspack 或 Farm 前端进入 `web` 目录执行 `npm run start:mock`；该命令只启动开发服务器，请先启动本服务。保持 `GLOBAL_PREFIX=/`，前端会去掉 `/api` 再转发到本服务。

## Docker Compose

```bash
docker compose up -d --build
docker compose logs -f app
```

默认数据库 `tinypro_db`，用户 `root`，密码 `123456`，应用地址 `http://localhost:3000`。不要把这组密码用于生产。停止：`docker compose down`。

## 改表结构

Hibernate 使用 `ddl-auto=validate`，只检查表结构，不修改表。新的结构变更增加更高版本的迁移文件，不要改已经执行过的脚本。已有非空库的 baseline 步骤见 `FLYWAY.md`。

遇到问题可以添加官方小助手微信 `opentiny-official`。
