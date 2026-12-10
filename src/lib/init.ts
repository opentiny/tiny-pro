import { parse, stringify } from 'yaml';
import { randomBytes } from 'crypto';
import * as path from 'path';
import { copySync } from 'fs-extra';
import chalk from 'chalk';
import spawn from 'cross-spawn';
import inquirer, { QuestionCollection } from 'inquirer';
import { cliConfig, logs, fs } from '@opentiny/cli-devkit';
import { createEditor } from 'properties-parser';
import {
  buildCommand,
  buildConfigs,
  BuildTool,
  devCommand,
  devDependencies,
  FEATURE_OPTIONS,
  FeatureType,
  LowcodeEngine,
  ProjectInfo,
  removedCommand,
  removeDependencies,
  ServerFrameworks,
  VueVersion,
} from './interfaces';
import utils from './utils';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'fs';

const log = logs('tiny-toolkit-pro');
const VUE_TEMPLATE_PATH = 'tinyvue';
const DEFAULT_PROJECT_NAME = 'tiny-pro';
// 拷贝模板时需要排除的本地开发残留目录名（相对于模板根目录逐段匹配）
const TEMPLATE_EXCLUDED_DIRS = ['node_modules', 'dist', 'logs'];

/**
 * 生成模板拷贝过滤器，必须基于模板根目录的相对路径匹配
 */
const createTemplateCopyFilter = (from: string) => {
  const root = path.resolve(from);
  return (src: string) => {
    const relative = path.relative(root, path.resolve(src));
    if (!relative) {
      return true;
    }
    return !relative
      .split(path.sep)
      .some((segment) => TEMPLATE_EXCLUDED_DIRS.includes(segment));
  };
};

// Keep the generated value compatible with the legacy 8-character Base64
// secret format, e.g. `0Zi4SA==`.
const generateJwtSecret = (): string => randomBytes(32).toString('base64');

/**
 * 询问创建项目的描述，使用的技术栈
 *
 * @returns object { description: 项目描述,framework: 框架, name: 项目名称 ,serverFramework:使用技术栈, dialect：数据库，DB_host:数据库地址，DB_port:数据库端口，database：数据库名称，username：数据库用户名，password：数据库密码，}
 */
const getProjectInfo = (): Promise<ProjectInfo> => {
  const question: QuestionCollection<ProjectInfo> = [
    {
      type: 'input',
      name: 'name',
      message: '请输入项目名称：',
      default: DEFAULT_PROJECT_NAME,
      // 必填校验
      validate: (input: string) => Boolean(input),
    },
    {
      type: 'input',
      name: 'description',
      message: '请输入项目描述：',
      default: '基于TinyPro套件创建的中后台系统',
    },
    {
      type: 'list',
      name: 'framework',
      message: '请选择您希望使用的客户端技术栈：',
      choices: [{ name: 'vue', value: VUE_TEMPLATE_PATH }],
      default: VUE_TEMPLATE_PATH,
      prefix: '*',
    },
    {
      type: 'list',
      name: 'serverFramework',
      message:
        '请选择是否集成服务端（Nest.js / SpringBoot），默认仅生成前端项目：',
      choices: [
        // { name: 'Egg.js', value: ServerFrameworks.EggJs },
        { name: '仅生成前端项目', value: ServerFrameworks.Skip },
        { name: '集成 Nest.js 服务端', value: ServerFrameworks.NestJs },
        { name: '集成 SpringBoot 服务端', value: ServerFrameworks.SpringBoot },
      ],
      default: ServerFrameworks.Skip,
      prefix: '*',
      when: (answers) => answers.framework === VUE_TEMPLATE_PATH,
    },
    {
      type: 'list',
      name: 'lowcodeEngine',
      message: '是否集成低代码设计器：',
      choices: [
        { name: '是，集成低代码设计器', value: LowcodeEngine.Include },
        { name: '否，暂不集成', value: LowcodeEngine.Skip },
      ],
      default: LowcodeEngine.Skip,
      prefix: '*',
      when: (answers) => answers.framework === VUE_TEMPLATE_PATH,
    },
    {
      type: 'list',
      name: 'buildTool',
      message: '请选择你想要的构建工具: ',
      choices: [
        { name: 'Vite', value: BuildTool.Vite },
        { name: 'Webpack', value: BuildTool.Webpack },
        { name: 'Rspack', value: BuildTool.Rspack },
        { name: 'Farm', value: BuildTool.Farm },
      ],
      default: BuildTool.Vite,
      prefix: '*',
    },
    {
      type: 'checkbox',
      name: 'features',
      message: '请选择需要额外集成的功能（可多选）: ',
      choices: FEATURE_OPTIONS.map((feature) => ({
        name: feature.name,
        value: feature.value,
      })),
      default: [],
      prefix: '*',
      when: (answers) => answers.framework === VUE_TEMPLATE_PATH,
    },
    {
      type: 'list',
      name: 'serverConfirm',
      message:
        '请确保已安装数据库服务（参考文档 https://www.opentiny.design/tiny-cli/docs/toolkits/pro#database）：',
      choices: [
        { name: '已完成数据库服务安装，开始配置', value: true },
        { name: '暂不配置服务端', value: false },
      ],
      prefix: '*',
      when: (answers) =>
        answers.framework === VUE_TEMPLATE_PATH &&
        answers.serverFramework !== ServerFrameworks.Skip,
    },
    {
      type: 'input',
      name: 'redisHost',
      message: '请输入Redis地址：',
      default: 'localhost',
      prefix: '*',
      when: (answers) => answers.serverConfirm,
    },
    {
      type: 'input',
      name: 'redisPort',
      message: '请输入Redis端口：',
      default: 6379,
      prefix: '*',
      when: (answers) => answers.serverConfirm,
    },
    {
      type: 'list',
      name: 'dialect',
      message: '请选择数据库类型：',
      choices: [
        { name: 'MySql', value: 'mysql' },
        { name: '暂不配置', value: '' },
      ],
      default: 'mysql',
      prefix: '*',
      when: (answers) => answers.serverConfirm,
    },
    {
      type: 'input',
      name: 'host',
      message: '请输入数据库地址：',
      default: 'localhost',
      prefix: '*',
      when: (answers) => answers.dialect,
    },
    {
      type: 'input',
      name: 'port',
      message: '请输入数据库端口：',
      default: 3306,
      prefix: '*',
      when: (answers) => answers.host,
    },
    {
      type: 'input',
      name: 'database',
      message: '请输入数据库名称：',
      prefix: '*',
      validate: (input: string) => Boolean(input),
      when: (answers) => answers.host,
    },
    {
      type: 'input',
      name: 'username',
      message: '请输入登录用户名：',
      default: 'root',
      prefix: '*',
      when: (answers) => answers.host,
    },
    {
      type: 'password',
      name: 'password',
      message: '请输入密码：',
      prefix: '*',
      when: (answers) => answers.host,
    },
  ];
  return inquirer.prompt(question);
};

/**
 * 同步创建低代码设计器项目文件目录、文件
 * @answers 询问客户端问题的选择值
 */
const createLowcodeDesignerSync = (answers: ProjectInfo) => {
  const { name, lowcodeEngine } = answers;
  if (lowcodeEngine !== LowcodeEngine.Include) {
    return;
  }

  // 复制低代码设计器相关目录
  const lowcodeFrom = utils.getTemplatePath(lowcodeEngine);
  const lowcodeTo = utils.getDistPath(`${name}/${lowcodeEngine}`);

  copySync(lowcodeFrom, lowcodeTo, {
    filter: createTemplateCopyFilter(lowcodeFrom),
  });
  log.success('低代码设计器模板复制成功');
};

/**
 * 复制 Agent 验证套件到生成项目根目录：
 * Playwright 配置、DOM 示例用例、AGENTS.md、skills/tiny-pro-verify 验证技能。
 */
const createAgentVerifySync = (rootPath: string) => {
  const verifyFrom = utils.getTemplatePath('verify');
  copySync(verifyFrom, rootPath, {
    filter: createTemplateCopyFilter(verifyFrom),
  });
  log.success('Agent 验证套件（Playwright / DOM）创建成功');
};

/**
 * 同步创建 monorepo 根目录配置文件
 * 无论是否集成服务端，生成项目统一由 pnpm workspace 管理：
 * name/package.json、name/pnpm-workspace.yaml、name/.gitignore
 */
const createMonorepoRootSync = (answers: ProjectInfo) => {
  const {
    name,
    description,
    serverFramework,
    serverConfirm,
    lowcodeEngine,
    features,
  } = answers;
  const rootPath = utils.getDistPath(name);

  // 参与 workspace 的 Node 子包（springboot 为 Java 工程，不参与）
  const packages = ['web'];
  if (serverConfirm && serverFramework === ServerFrameworks.NestJs) {
    packages.push(ServerFrameworks.NestJs);
  }
  if (lowcodeEngine === LowcodeEngine.Include) {
    packages.push(LowcodeEngine.Include);
  }
  writeFileSync(
    path.join(rootPath, 'pnpm-workspace.yaml'),
    `packages:\n${packages.map((pkg) => `  - ${pkg}`).join('\n')}\n`
  );

  // 根 package.json 提供一键启动脚本，子包通过目录引用，与包名无关
  // 统一使用 npm 启动，保证未安装 pnpm 的用户也可执行各脚本
  const npmRunWeb = 'npm run --prefix web';
  const scripts: Record<string, string> = {
    build: `${npmRunWeb} build`,
  };
  if (serverConfirm) {
    // 已集成服务端：前端直连后端启动（不走 mock 服务）
    scripts.dev = `${npmRunWeb} dev`;
  } else {
    // 仅前端项目：vite + 8848 mock 服务并行启动，无需 mysql/redis
    scripts['start:mock'] = `${npmRunWeb} start:mock`;
  }
  scripts['test:e2e'] = 'playwright test';
  if (serverConfirm && serverFramework === ServerFrameworks.NestJs) {
    const npmRunNest = `npm run --prefix ${ServerFrameworks.NestJs}`;
    scripts['dev:backend'] = `${npmRunNest} start:dev`;
    // 后端 mock 调试：不连 MySQL/Redis，登录与系统引导由内存 mock 数据接管
    scripts['nest:mock'] = `${npmRunNest} start:mock`;
  }
  const tinyRobotEnabled = (features ?? []).includes(FeatureType.TinyRobot);
  const rootPackageJson = {
    name,
    description,
    scripts,
    version: '1.0.0',
    private: true,
    devDependencies: {
      '@playwright/test': '^1.65.0',
    },
    pnpm: {
    // npm 不识别 pnpm-workspace.yaml，补充 workspaces 字段使 npm install 同样可用
    workspaces: packages,
    // tiny-robot-chat 依赖 ^1.30.0；低版本 SDK 的 exports 不支持子路径
    // 目录导入会导致 vite 预构建失败，仅集成 TinyRobot 时锁定已知可用版本
    // （pnpm 读 pnpm.overrides，npm 读顶层 overrides）
    ...(tinyRobotEnabled && {
      pnpm: {
        overrides: {
          '@modelcontextprotocol/sdk': '1.32.1',
        },
      },
      overrides: {
        '@modelcontextprotocol/sdk': '1.32.1',
      },
    }),
  };
  writeFileSync(
    path.join(rootPath, 'package.json'),
    JSON.stringify(rootPackageJson, null, 2)
  );

  if (tinyRobotEnabled) {
    // TinyRobot 各包新版本在 npmmirror 可能存在同步延迟，仅 @opentiny 作用域走官方源，
    // 其余依赖仍用用户默认镜像，保证初始化后无需额外操作即可 pnpm i / npm install；
    // npm 默认会把 tarball 地址重写回默认源（replace-registry-host=npmjs），
    // 镜像未同步时会 404，必须置为 never
    writeFileSync(
      path.join(rootPath, '.npmrc'),
      [
        '# TinyRobot 最新版本仅在 npm 官方源可稳定解析，镜像同步后可删除本文件',
        '@opentiny:registry=https://registry.npmjs.org',
        'replace-registry-host=never',
        '',
      ].join('\n')
    );
  }

  writeFileSync(
    path.join(rootPath, '.gitignore'),
    [
      'node_modules',
      'dist',
      '*.log',
      '.env',
      'playwright-report',
      'test-results',
      'blob-report',
      '',
    ].join('\n')
  );
  createAgentVerifySync(rootPath);
  log.success(
    'monorepo 根目录配置（package.json / pnpm-workspace.yaml）创建成功'
  );
};

/**
 * 同步创建服务端项目文件目录、文件
 * @answers 询问客户端问题的选择值
 * @dbAnswers  询问服务端配置的选择值
 */
const createServerSync = (answers: ProjectInfo) => {
  const { name, serverFramework } = answers;
  // 复制服务端相关目录
  const serverFrom = utils.getTemplatePath(`${serverFramework}`);
  const serverTo = utils.getDistPath(`${name}/${serverFramework}`);
  if (serverFramework === ServerFrameworks.SpringBoot) {
    console.log('springboot的服务端配置');
    // 拷贝 SpringBoot 模板代码到目标目录
    copySync(serverFrom, serverTo, {
      filter: createTemplateCopyFilter(serverFrom),
    });

    // ===== 1. 定义统一的配置对象（从用户输入中提取，不写死）=====
    const config = {
      DB_HOST: answers.host ?? 'localhost',
      DB_PORT: Number(answers.port ?? 3306),
      DB_USERNAME: answers.username ?? 'root',
      DB_PASSWORD: answers.password ?? 'root',
      DB_NAME: answers.database ?? 'mydb',
      DB_SYNCHRONIZE: false,
      DB_AUTOLOADENTITIES: true,
      AUTH_SECRET: 'secret',
      REDIS_SECONDS: 7200,
      REDIS_HOST: answers.redisHost ?? 'localhost',
      REDIS_PORT: Number(answers.redisPort ?? 6379),
      EXPIRES_IN: '2h',
      PAGINATION_PAGE: 1,
      PAGINATION_LIMIT: 10,
      SERVER_PORT: 3000, // 可以改为 answers.serverPort || 3000，如果将来要支持动态端口
    };

    // ===== 2. 拷贝模板后，设置 Spring Boot 本地配置文件路径 =====
    const basePropertiesFilePath = path.join(
      serverTo,
      'src/main/resources/application.properties'
    );
    const propertiesFilePath = path.join(
      serverTo,
      'src/main/resources/application-local.properties'
    );

    if (
      !existsSync(basePropertiesFilePath) ||
      !existsSync(propertiesFilePath)
    ) {
      throw new Error(`❌ 未找到 Spring Boot 配置文件：${propertiesFilePath}`);
    }

    // CLI-generated projects use local settings by default.
    const baseEditor = createEditor(basePropertiesFilePath);
    baseEditor.set('spring.profiles.default', 'local');
    baseEditor.save(basePropertiesFilePath);

    // ✅ 使用 createEditor 读取本地 properties 文件

    // ✅ 1. 使用 createEditor 读取 properties 文件
    const editor = createEditor(propertiesFilePath);

    // ✅ 3. 使用 editor.set(...) 方法逐一设置每一个配置项
    editor.set('server.port', config.SERVER_PORT.toString()); // 动态端口

    editor.set(
      'spring.datasource.url',
      `jdbc:mysql://${config.DB_HOST}:${config.DB_PORT}/${config.DB_NAME}?allowMultiQueries=true&serverTimezone=GMT%2B8&useUnicode=true&characterEncoding=utf8&autoReconnect=true&allowMultiQueries=true&allowPublicKeyRetrieval=true&useSSL=false`
    );
    editor.set('spring.datasource.username', config.DB_USERNAME);
    editor.set('spring.datasource.password', config.DB_PASSWORD);
    editor.set(
      'spring.datasource.driver-class-name',
      'com.mysql.cj.jdbc.Driver'
    );

    // HikariCP 配置
    editor.set('spring.datasource.hikari.pool-name', 'HikariCPDatasource');
    editor.set('spring.datasource.hikari.minimum-idle', '5');
    editor.set('spring.datasource.hikari.idle-timeout', '180000');
    editor.set('spring.datasource.hikari.maximum-pool-size', '10');
    editor.set('spring.datasource.hikari.auto-commit', 'true');
    editor.set('spring.datasource.hikari.max-lifetime', '180000');
    editor.set('spring.datasource.hikari.connection-timeout', '5000');

    // MyBatis-Plus
    editor.set('mybatis-plus.mapper-locations', 'classpath:mappers/*.xml');
    editor.set('mybatis-plus.type-aliases-package', 'com.TinyPro.entity.po');
    editor.set(
      'mybatis-plus.configuration.map-underscore-to-camel-case',
      'true'
    );
    editor.set(
      'mybatis-plus.configuration.default-enum-type-handler',
      'org.apache.ibatis.type.EnumOrdinalTypeHandler'
    );

    // JPA (如同时使用)
    // Hibernate only validates the Flyway-managed schema; it must never alter it.
    editor.set('spring.jpa.hibernate.ddl-auto', 'validate');
    editor.set(
      'spring.jpa.database-platform',
      'org.hibernate.dialect.MySQL8Dialect'
    );
    editor.set(
      'spring.jpa.properties.hibernate.dialect',
      'org.hibernate.dialect.MySQL8Dialect'
    );
    editor.set(
      'spring.jpa.properties.hibernate.dialect.storage_engine',
      'innodb'
    );
    editor.set(
      'spring.jpa.properties.hibernate.globally_quoted_identifiers',
      'false'
    );
    editor.set(
      'spring.jpa.hibernate.naming.physical-strategy',
      'org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl'
    );

    // JWT
    // Generate a project-specific fallback once. Deployments can override it
    // with JWT_SECRET without changing the generated project files.
    editor.set('jwt.secret', `\${JWT_SECRET:${generateJwtSecret()}}`);

    // Redis
    editor.set('spring.data.redis.host', config.REDIS_HOST);
    editor.set('spring.data.redis.port', config.REDIS_PORT.toString());
    editor.set('spring.data.redis.timeout', '2s');
    editor.set('spring.data.redis.connect-timeout', '2s');

    // Actuator readiness checks the application dependencies used by probes.
    editor.set(
      'management.endpoint.health.group.readiness.include',
      'readinessState,db,redis'
    );

    // ✅ 4. 保存修改后的内容到原 .properties 文件
    editor.save(propertiesFilePath);

    log.success(`✅ Spring Boot 配置文件已更新：${propertiesFilePath}`);
  } else if (serverFramework === ServerFrameworks.NestJs) {
    const config = {
      DATABASE_HOST: answers.dialect && (answers.host ?? 'localhost'),
      DATABASE_PORT: answers.dialect && Number(answers.port ?? 3306),
      DATABASE_USERNAME: answers.dialect && (answers.username ?? 'root'),
      DATABASE_PASSWORD: answers.dialect && (answers.password ?? 'root'),
      DATABASE_NAME: answers.dialect && answers.database,
      DATABASE_SYNCHRONIZE: false,
      DATABASE_AUTOLOADENTITIES: true,
      AUTH_SECRET: 'secret',
      REDIS_SECONDS: 7200,
      REDIS_HOST: answers.redisHost ?? 'localhost',
      REDIS_PORT: Number(answers.redisPort ?? 6379),
      EXPIRES_IN: '2h',
      PAGINATION_PAGE: 1,
      PAGINATION_LIMIT: 10,
    };
    const envStr = objToEnv(config);
    const overwriteDockerComposeConfig = {
      // @see https://hub.docker.com/_/mysql
      // This variable is mandatory and specifies the password that will be set for the MySQL root superuser account.
      MYSQL_ROOT_PASSWORD: config.DATABASE_PASSWORD,
      MYSQL_DATABASE: config.DATABASE_NAME,
      MYSQL_USER:
        config.DATABASE_USERNAME === 'root' ? undefined : config.DATABASE_NAME,
      MYSQL_PASSWORD:
        config.DATABASE_USERNAME === 'root'
          ? undefined
          : config.DATABASE_PASSWORD,
    };
    copySync(serverFrom, serverTo, {
      filter: createTemplateCopyFilter(serverFrom),
    });
    writeFileSync(path.join(serverTo, '.env'), envStr);
    const dockerComposeYaml = readFileSync(
      path.join(serverTo, 'docker-compose.yml')
    ).toString();
    const yaml = parse(dockerComposeYaml);
    const { services } = yaml;
    const mysql = services.mysql;
    mysql.environment = overwriteDockerComposeConfig;
    writeFileSync(path.join(serverTo, 'docker-compose.yml'), stringify(yaml));
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const objToEnv = (obj: Record<string, any>) => {
  return Object.entries(obj)
    .map(([key, value]) => {
      const v = typeof value === 'string' ? `'${value}'` : value;
      return [key, '=', v].join(' ');
    })
    .join('\n');
};

const packageJsonProcess = (
  buildTool: BuildTool,
  packages: Record<string, string | Record<string, string | boolean>>,
  currentPath: string
) => {
  const match = (pattern: RegExp, items: Array<string>) => {
    return items.filter((item) => pattern.test(item));
  };
  const removeDeps = () => {
    const devDeps = devDependencies[buildTool];
    devDeps.forEach((devDep) => {
      if (typeof devDep === 'string') {
        packages.devDependencies[devDep] = undefined;
      }
      if (devDep instanceof RegExp) {
        const deps = match(devDep, Object.keys(packages.devDependencies));
        if (!deps.length) {
          return;
        }
        deps.forEach((dep) => {
          if (packages.devDependencies[dep]) {
            packages.devDependencies[dep] = undefined;
          }
        });
      }
    });
    const dependencies = removeDependencies[buildTool];
    dependencies.forEach((dep: string | RegExp) => {
      if (typeof dep === 'string') {
        if (!packages.dependencies[dep]) {
          return;
        }
        packages.dependencies[dep] = undefined;
      }
      if (dep instanceof RegExp) {
        const keys = match(dep, Object.keys(packages.devDependencies));
        keys.forEach((key) => {
          if (!packages.dependencies[key]) {
            return;
          }
          packages.dependencies[key] = undefined;
        });
      }
    });
  };
  const replaceScript = (name: string, command: string | undefined) => {
    packages.scripts[name] = command;
  };
  const removeScripts = () => {
    const scripts = removedCommand;
    scripts.forEach((script) => {
      replaceScript(script, undefined);
    });
  };
  const replaceBuildCommand = () => {
    const command = buildCommand[buildTool];
    replaceScript('build', command);
  };
  const replaceDevCommand = () => {
    const command = devCommand[buildTool];
    replaceScript('start:mock', command);
  };
  const remove = () => {
    const removedPaths = buildConfigs[buildTool];
    const paths = removedPaths
      .filter((removedPath) => existsSync(path.join(currentPath, removedPath)))
      .map((p) => path.join(currentPath, p));
    if (!paths.length) {
      return;
    }
    let willRemovePath = '';
    try {
      paths.forEach((removePath) => {
        willRemovePath = removePath;
        rmSync(removePath, { recursive: true, force: true });
      });
    } catch {
      log.error(`删除${willRemovePath}错误`);
    }
  };
  removeDeps();
  removeScripts();
  replaceBuildCommand();
  replaceDevCommand();
  return remove;
};

// 模板中预置的 TinyRobot 注入标记：选中时替换为实际代码，未选中/集成失败时整行清除
const TINY_ROBOT_MARKER_PATTERN = /__TINY_ROBOT_/;
const TINY_ROBOT_LAYOUT_IMPORT_MARKER = '// __TINY_ROBOT_CHAT_IMPORT__';
const TINY_ROBOT_LAYOUT_COMPONENT_MARKER = '<!-- __TINY_ROBOT_CHAT__ -->';
const TINY_ROBOT_VITE_PROXY_MARKER = '// __TINY_ROBOT_MCP_PROXY__';

const stripTinyRobotMarkers = (filePath: string) => {
  if (!existsSync(filePath)) {
    return;
  }
  const content = readFileSync(filePath, { encoding: 'utf8' });
  const cleaned = content
    .split('\n')
    .filter((line) => !TINY_ROBOT_MARKER_PATTERN.test(line))
    .join('\n');
  writeFileSync(filePath, cleaned);
};

/**
 * 按需集成 TinyRobot 智能助手（AI 对话）
 * 选中时通过官方 CLI（npx @opentiny/tiny-robot-cli add chat）生成 src/tiny-robot-chat
 * 并写入依赖，再把组件挂载到默认布局；未选中或集成失败时不保留任何相关代码
 */
const integrateTinyRobot = (answers: ProjectInfo) => {
  const { name, features } = answers;
  const webPath = utils.getDistPath(`${name}/web`);
  const layoutPath = path.join(webPath, 'src/layout/default-layout.vue');
  const viteConfigPath = path.join(webPath, 'config/vite.config.dev.ts');
  const enabled = (features ?? []).includes(FeatureType.TinyRobot);

  if (!enabled) {
    stripTinyRobotMarkers(layoutPath);
    stripTinyRobotMarkers(viteConfigPath);
    return;
  }

  log.info(
    '正在通过 @opentiny/tiny-robot-cli 集成 TinyRobot 智能助手，请耐心等待...'
  );
  const result = spawn.sync(
    'npx',
    ['-y', '@opentiny/tiny-robot-cli', 'add', 'chat', '--yes'],
    {
      cwd: webPath,
      stdio: 'inherit',
      env: {
        ...process.env,
        // 官方源 .npmrc 在 createMonorepoRootSync 阶段才写入，npx 拉取时还不存在；
        // 镜像可能尚未同步该 CLI，这里通过环境变量让 @opentiny 作用域直接走官方源
        'npm_config_@opentiny:registry': 'https://registry.npmjs.org',
        npm_config_replace_registry_host: 'never',
      },
    }
  );
  if (result.status !== 0) {
    stripTinyRobotMarkers(layoutPath);
    stripTinyRobotMarkers(viteConfigPath);
    log.error('TinyRobot 智能助手集成失败，已跳过，不影响其余项目文件');
    log.info(`可稍后进入 web 目录手动集成，步骤：
1. 执行 npx @opentiny/tiny-robot-cli add chat --yes 生成 src/tiny-robot-chat
2. 在 src/layout/default-layout.vue 中引入并渲染组件：import TinyRobotChat from '@/tiny-robot-chat/TinyRobotChat.vue'，模板中添加 <TinyRobotChat />
3. 如需 MCP 示例，在 config/vite.config.dev.ts 的 proxy 中增加 /modelcontextprotocol-mcp 代理（参考 https://sonyleo.github.io/tiny-robot/alpha/guide/cli-integration.html）`);
    return;
  }

  // 挂载组件到默认布局（与官方文档推荐用法一致，无条件渲染）
  const layoutContent = readFileSync(layoutPath, { encoding: 'utf8' })
    .replace(
      TINY_ROBOT_LAYOUT_IMPORT_MARKER,
      "import TinyRobotChat from '@/tiny-robot-chat/TinyRobotChat.vue'"
    )
    .replace(TINY_ROBOT_LAYOUT_COMPONENT_MARKER, '<TinyRobotChat />');
  writeFileSync(layoutPath, layoutContent);

  // 生成的 MCP 示例走 /modelcontextprotocol-mcp 本地代理，仅 vite 开发配置需要注入
  if (existsSync(viteConfigPath)) {
    const proxyLines = [
      '// TinyRobot MCP 示例服务代理（详见 https://sonyleo.github.io/tiny-robot/alpha/guide/cli-integration.html）',
      `'/modelcontextprotocol-mcp': {`,
      `  target: 'https://modelcontextprotocol.io/mcp',`,
      `  changeOrigin: true,`,
      `  rewrite: path => path.replace(/^\\/modelcontextprotocol-mcp/, ''),`,
      `},`,
    ].join('\n        ');
    const viteConfigContent = readFileSync(viteConfigPath, {
      encoding: 'utf8',
    }).replace(TINY_ROBOT_VITE_PROXY_MARKER, proxyLines);
    writeFileSync(viteConfigPath, viteConfigContent);
  }

  // 将模型 API Key 占位写入 web/.env，用户填入即可联网回答（vite 全模式加载 .env）
  const envPath = path.join(webPath, '.env');
  if (existsSync(envPath)) {
    const envContent = readFileSync(envPath, { encoding: 'utf8' });
    if (!envContent.includes('VITE_ALIYUN_DASHSCOPE_KEY')) {
      writeFileSync(
        envPath,
        `${envContent.trimEnd()}\n\n# TinyRobot 智能助手大模型 API Key，按需配置其一即可联网回答（参考 .env.example）\n# 阿里云百炼（Qwen），同时用于高德 MCP 示例的鉴权\nVITE_ALIYUN_DASHSCOPE_KEY=\n# DeepSeek\nVITE_DEEPSEEK_API_KEY=\n`
      );
    }
  }

  log.success('TinyRobot 智能助手集成成功');
};

/**
 * 同步创建客户端项目文件目录、文件
 * @answers 询问客户端问题的选择值
 * @dbAnswers  询问服务端配置的选择值
 */
const createProjectSync = (answers: ProjectInfo) => {
  const {
    description,
    name,
    serverConfirm,
    buildTool,
    lowcodeEngine,
    features,
  } = answers;
  const templatePath = VueVersion.Vue3;
  // 模板来源目录
  const from = utils.getTemplatePath(templatePath);
  // 复制模板的目标目录（生成项目统一为 monorepo 结构，前端固定在 name/web）
  const to = utils.getDistPath(`${name}/web`);
  // 忽略本地开发残留的 dist 等产物（与发布包 .npmignore 行为保持一致）
  fs.copyTpl(from, to, undefined, {
    ignore: ['node_modules', '.DS_Store', '.idea', 'dist'],
  });
  // 将项目名称、描述写入 package.json中，并根据构建工具调整 scripts 与依赖
  // 无论是否集成服务端，前端项目都需要处理，保证单独的前端项目也可运行
  try {
    const packageJsonPath = path.join(to, 'package.json');
    const packageJson = JSON.parse(
      fs.readFileSync(packageJsonPath, { encoding: 'utf8' })
    );
    // 根 package.json 占用项目名，web 子包使用 name-web 避免 workspace 重名
    packageJson.name = `${name}-web`;
    packageJson.description = description;
    const remove = packageJsonProcess(buildTool, packageJson, to);
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2), {
      encoding: 'utf8',
    });
    remove();
  } catch (e) {
    log.error(e);
    log.error('配置项目信息创建失败');
  }

  // 配置环境变量
  try {
    const envPath = path.join(to, 'dev.env');
    const envContent = fs.readFileSync(envPath, { encoding: 'utf8' });
    let updatedEnvContent = envContent;

    // 如果不对接服务端，删除VITE_MOCK_IGNORE配置。按行删除、保留其余行的原始格式，
    if (!serverConfirm) {
      updatedEnvContent = updatedEnvContent
        .split('\n')
        .filter((line) => !line.trim().startsWith('VITE_MOCK_IGNORE'))
        .join('\n');
    }

    // 兼容 "KEY=value" 与 "KEY = value" 两种格式，无论当前值是 true 还是 false 都能改写
    const setEnvFlag = (content: string, key: string, enabled: boolean) =>
      content.replace(
        new RegExp(`(${key}\\s*=\\s*)(true|false)`),
        `$1${enabled}`
      );

    // 根据用户选择设置低代码设计器环境变量
    const lowcodeEnabled = lowcodeEngine === LowcodeEngine.Include;
    updatedEnvContent = setEnvFlag(
      updatedEnvContent,
      'VITE_LOWCODE_DESIGNER_ENABLED',
      lowcodeEnabled
    );

    // 根据用户多选结果设置各可选功能的环境变量（仅处理声明了 envKey 的功能）
    const selectedFeatures = features ?? [];
    FEATURE_OPTIONS.forEach((feature) => {
      if (!feature.envKey) {
        return;
      }
      const enabled = selectedFeatures.includes(feature.value);
      updatedEnvContent = setEnvFlag(
        updatedEnvContent,
        feature.envKey,
        enabled
      );
    });

    // 仅前端项目开启模拟登录：登录不请求后端接口，直接模拟登录成功
    updatedEnvContent = setEnvFlag(
      updatedEnvContent,
      'VITE_MOCK_LOGIN_ENABLED',
      !serverConfirm
    );

    fs.writeFileSync(envPath, updatedEnvContent);
    log.success(`低代码设计器环境变量已设置为: ${lowcodeEnabled}`);
  } catch (e) {
    log.error(e);
    log.error('配置环境变量失败');
    log.info('请手动配置env信息');
  }

  // 按需集成 TinyRobot 智能助手（CLI 会改写 web/package.json，需在模板拷贝与包信息处理之后执行）
  integrateTinyRobot(answers);

  if (serverConfirm) {
    // 如果对接服务端，执行文件复制及相关配置（ WIP: 后台接口暂未全量完成，部分接口还是使用mock ）
    createServerSync(answers);
  }

  // 如果选择了低代码设计器，复制低代码设计器模板
  createLowcodeDesignerSync(answers);

  // 最后统一创建 monorepo 根目录配置（web / 服务端 / 低代码设计器）
  createMonorepoRootSync(answers);
};

/**
 * 打印初始化完成后的下一步操作提示
 */
const printNextSteps = (answers: ProjectInfo, prefix: string) => {
  const { name, serverFramework, serverConfirm, lowcodeEngine, features } =
    answers;

  /* prettier-ignore-start */
  console.log(
    chalk.yellow(
      '\n--------------------初始化成功,请按下面提示进行操作--------------------\n'
    )
  );

  console.log(
    chalk.green(
      `${chalk.yellow(
        `$ cd ${name} && pnpm i(推荐) 或者 npm install`
      )}         # 安装全部依赖（monorepo 一次安装 web${
        serverConfirm ? ' + server' : ''
      }）`
    )
  );
  console.log(
    chalk.green(
      `${chalk.yellow(
        serverConfirm
          ? `$ cd ${name} && pnpm dev(推荐) 或者 npm run dev`
          : `$ cd ${name} && pnpm start:mock(推荐) 或者 npm run start:mock`
      )}     # 开启web开发环境，${
        serverConfirm ? '使用前后端模式' : '使用mock模式'
      }`
    )
  );

  if (serverConfirm) {
    console.log(
      chalk.green(
        `${chalk.yellow(
          serverFramework === ServerFrameworks.SpringBoot
            ? `$ cd ${name}/springboot  # Java工程，参考目录内 Dockerfile / docker-compose.yml / pom.xml 启动`
            : `$ cd ${name} && pnpm dev:backend(推荐) 或者 npm run dev:backend`
        )}    # 开启server开发环境，${
          serverFramework === ServerFrameworks.SpringBoot
            ? '请确保已安装Java环境'
            : '请确保已安装Node.js环境'
        }，同时需安装且启用MySQL和Redis环境。`
      )
    );
    if (serverFramework === ServerFrameworks.NestJs) {
      console.log(
        chalk.green(
          `${chalk.yellow(
            `$ cd ${name} && pnpm nest:mock(推荐) 或者 npm run nest:mock`
          )} # 后端mock调试：无需MySQL/Redis，内存mock接管登录与引导数据，配合 pnpm dev 前端联调`
        )
      );
    }
  }

  // TinyRobot 智能助手 API Key 配置提示
  if ((features ?? []).includes(FeatureType.TinyRobot)) {
    console.log(
      chalk.green(
        `${chalk.yellow(
          `$ 配置 ${name}/web/.env 中的 VITE_ALIYUN_DASHSCOPE_KEY 或 VITE_DEEPSEEK_API_KEY`
        )}  # TinyRobot 智能助手需配置大模型 API Key 后才能联网回答`
      )
    );
  }

  // 低代码设计器启动提示
  if (lowcodeEngine && lowcodeEngine === LowcodeEngine.Include) {
    console.log(
      chalk.green(
        `${chalk.yellow(
          `$ cd ${name}/${lowcodeEngine} && pnpm dev`
        )}  # 开启低代码设计器开发环境`
      )
    );
  }

  console.log(
    chalk.green(
      `${chalk.yellow(
        `$ cd ${name} && pnpm exec playwright install chromium && pnpm test:e2e`
      )}  # 用 Playwright 校验页面 DOM`
    )
  );
  console.log(
    chalk.green(
      `${chalk.yellow(`$ ${prefix} help`)}          # 可查看当前套件的详细帮助`
    )
  );
  console.log(
    chalk.green(
      `\n建议将现有初始化的代码提交一次到master分支, 方便后续切换到 ${chalk.yellow(
        'daily/x.y.z'
      )} 分支进行开发`
    )
  );
  console.log(
    chalk.yellow(
      '\n-------------------- 技术支持：官方小助手微信opentiny-official --------------------\n'
    )
  );
};

// 安装依赖
export const installDependencies = (answers: ProjectInfo) => {
  const prefix = cliConfig.getBinName();
  const { name } = answers;

  // monorepo 根目录一条命令安装全部 workspace 依赖（web / nestJs / lowcode-designer）
  // 优先使用 pnpm（读 pnpm-workspace.yaml），未安装时回退 npm（读 workspaces 字段）
  const pnpmCheck = spawn.sync('pnpm', ['--version'], {
    stdio: 'ignore',
  });
  const packageManager = pnpmCheck.status === 0 ? 'pnpm' : 'npm';
  log.info(
    `正在使用 ${packageManager} 安装项目依赖，安装过程需要几十秒，请耐心等待...`
  );
  const installResult = spawn.sync(packageManager, ['install'], {
    cwd: name,
    stdio: 'inherit',
  });
  if (installResult.status === 0) {
    log.success('项目依赖安装成功');
  } else {
    throw new Error(installResult.error);
  }

  printNextSteps(answers, prefix);
};

export default async () => {
  // 拷贝模板到当前目录
  let projectInfo: ProjectInfo;

  try {
    // 创建项目文件夹及文件
    projectInfo = await getProjectInfo();
    createProjectSync(projectInfo);
  } catch (e) {
    log.error(e);
    log.error('项目模板创建失败');
    return;
  }
  printNextSteps(projectInfo, cliConfig.getBinName());
};
