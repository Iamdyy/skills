---
name: dyy-workflow
description: DYY 的前端项目工作流。需要初始化 JavaScript/TypeScript 项目、统一工具链或梳理 Monorepo 约定时使用；既有项目以自身规范为准，不因本技能自动迁移工具。
metadata:
  author: Anthony Fu
  maintainer: DYY
  version: "2026.09.30"
---

> 参考模板：[antfu/starter-ts](https://github.com/antfu/starter-ts)。初始化 TypeScript 项目时，参考其 `package.json` 脚本、`eslint.config.js`、`knip.json`、`tsdown.config.ts` 和工作流，不要重新发明一套目录结构。

## 使用边界

- 先读目标项目的 `AGENTS.md`、`package.json` 和锁文件，沿用现有包管理器、依赖版本、格式化及 CI 约定；下文的工具示例只是备选。
- 优先做能满足需求的最小改动。先跑针对性检查，报告实测结果；未运行的检查不算通过。
- 本地修改与发布是两步。提交、推送、创建 PR/MR 或发布须与用户当前明确约定的范围一致。

## 编码实践

### 代码组织

- **单一职责**：每个源文件应具有明确、聚焦的职责。
- **拆分大文件**：文件过大或承担过多职责时进行拆分。
- **类型分离**：始终将类型和接口分离至 `types.ts` 或 `types/*.ts`。
- **提取常量**：将常量移至独立的 `constants.ts` 文件。

### 运行环境

- **优先同构代码**：尽可能编写与运行时无关、可在 Node、浏览器和 Worker 中运行的代码。
- **明确标记运行环境**：特定环境的代码应在文件顶部添加注释：

```ts
// @env node
// @env browser
```

### TypeScript

- **显式返回类型**：尽可能显式声明返回类型。
- **避免复杂内联类型**：将复杂类型提取为独立的 `type` 或 `interface` 声明。

### 显式性

优先使用显式、可追溯的代码，而不是隐式的“魔法”。读者（人类或智能体）无需运行工具即可追踪每个名称的来源。

- **显式导入**：优先使用显式 `import` 语句。避免自动导入；框架提供自动导入时（如 Nuxt/Nitro），新项目应关闭它（参见 [应用开发](references/app-development.md)）。
- **默认不使用路径别名**：使用相对导入（`./foo`、`../bar`）。仅当项目已经配置路径别名（`@/`、`~/`、`#imports` 等）时使用，不为全新项目引入别名。

### 注释

- **避免不必要的注释**：代码应当能够自我解释。
- **解释为什么，而不是怎么做**：注释应说明原因或意图，而不是复述代码行为。

### 测试（Vitest）

- 测试文件：`foo.ts` → `foo.test.ts`（同一目录）。
- 使用 `describe`/`it` API，而非 `test`。
- 对复杂输出使用 `toMatchSnapshot`。
- 针对特定语言的快照使用带显式路径的 `toMatchFileSnapshot`。

---

## 工具链选择

### @antfu/ni 命令

| 命令 | 说明 |
|---------|-------------|
| `ni` | 安装依赖 |
| `ni <pkg>` / `ni -D <pkg>` | 添加依赖 / 开发依赖 |
| `nr <script>` | 运行脚本 |
| `nu` | 升级依赖 |
| `nun <pkg>` | 卸载依赖 |
| `nci` | 干净安装（`pnpm i --frozen-lockfile`） |
| `nlx <pkg>` | 执行包（`npx`） |

### 查询 npm 包版本

使用 [`fast-npm-meta`](https://github.com/antfu/fast-npm-meta) 查询包的最新版本。它通过小型元数据端点查询，而非下载完整 registry 数据（每个包可能达到数 MB）。

```bash
nlx fast-npm-meta version vite              # 7.3.1
nlx fast-npm-meta version "nuxt@^3.5"       # 3.5.22 — 支持版本范围
nlx fast-npm-meta version vite nuxt vue     # 同时查询多个包
nlx fast-npm-meta version vite --json       # 用于脚本的 JSON 输出
nlx fast-npm-meta full vite                 # 完整版本列表及 dist-tags
```

仅需要最新版本时，优先采用该工具，而不是 `npm view <pkg> version`，也优于直接读取 registry 中的 `package.json`。

### TypeScript 配置

```json
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true
  }
}
```

### ESLint 配置

```js
// eslint.config.js
import antfu from '@antfu/eslint-config'

export default antfu({
  type: 'lib', // 或 'app'（默认）
  pnpm: true, // 在 package.json 中强制使用 pnpm catalogs
  antislop: true, // 标记冗余或重复的 AI 风格代码，禁止显式 any
})
```

始终启用 `antislop: true`。它要求将 `eslint-plugin-slop` 和 `eslint-plugin-sonarjs` 安装为开发依赖。

详细配置选项见：[Atfu -eslint - 配置](references/antfu-eslint-config.md)。

### Knip

使用 [Knip](https://knip.dev) 检查未使用的文件、导出和依赖，因为 Linter 每次只能检查单个文件。

```json
// knip.json
{
  "$schema": "https://unpkg.com/knip@6/schema.json",
  "project": ["src/**/*.ts"],
  "ignoreDependencies": []
}
```

通过删除无用内容修复 Knip 报告的问题；仅将通过 `package.json` 脚本以外的方式调用的工具（例如 `taze`）加入 `ignoreDependencies`。

### 脚本与 CI 检查门禁

每个项目都应提供一个 `ci` 脚本，通过单条命令运行全部检查：

```json
{
  "scripts": {
    "build": "tsdown",
    "lint": "eslint --cache",
    "typecheck": "tsc",
    "knip": "knip",
    "test": "pnpm run build && vitest",
    "ci": "pnpm run lint && pnpm run typecheck && pnpm run knip && pnpm run test --run"
  }
}
```

**每次提交前，先执行 `nr lint --fix` 格式化，再执行 `nr ci` 并确保通过。** CI 失败时不得提交；应修复根因，而非禁用规则或增加忽略项。

<a id="git-hooks"></a>

### 巨钩

使用 `simple-git-hooks` + `nano-staged`。pre-commit 钩子运行完整的 CI 门禁，`prepare` 还通过 `skills-npm` 安装智能体技能：

```json
{
  "scripts": {
    "prepare": "git config core.hooksPath .githooks && simple-git-hooks && skills-npm"
  },
  "simple-git-hooks": {
    "pre-commit": "pnpm i --frozen-lockfile --ignore-scripts --offline && pnpm run ci && pnpx nano-staged"
  },
  "nano-staged": {
    "*": "eslint --fix --no-warn-ignored"
  }
}
```

将 `.githooks` 加入 `.gitignore`，并在 `pnpm-workspace.yaml` 的 `allowBuilds` 中加入 `simple-git-hooks: true`。

<a id="skills-npm"></a>

### 技能-npm

[`skills-npm`](https://github.com/antfu/skills-npm) 在每次安装时，将已安装 npm 包内的智能体技能（以及通过 `skills` 字段声明并获取的技能）以符号链接的方式关联至智能体技能目录。将其安装为开发依赖，按上面的示例接入 `prepare`；将 `skills/npm-*` 加入 `.gitignore`，提交生成的 `skills-npm-lock.json`。

### 发布

优先使用 npm Trusted Publishing（OIDC），而不是 `NPM_TOKEN` 密钥：通过带有 `id-token: write` 权限的 `release.yml`，在 CI 中根据 `v*` 标签发布；`nr release`（`bumpp`）仅负责升级版本、打标签和推送。详情见 [设置](references/setting-up.md#publishing-with-npm-trusted-publishing-oidc)。

<a id="pnpm-catalogs"></a>

### pnpm 目录

在 `pnpm-workspace.yaml` 中通过命名 catalogs 管理版本：

| Catalog | 用途 |
|---------|---------|
| `prod` | 生产依赖 |
| `inlined` | 由打包器内联的依赖 |
| `dev` | 开发工具（Linter、打包器、测试） |
| `frontend` | 前端库 |

避免使用默认 catalog。可根据项目需要调整 catalog 名称。

---

## 参考文档

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| ESLint 配置 | 框架支持、antislop、格式化工具、规则覆盖、VS Code 设置 | [Atfu -eslint - 配置](references/antfu-eslint-config.md) |
| 项目初始化 | .gitignore、GitHub Actions、OIDC 可信发布、VS Code 扩展 | [设置](references/setting-up.md) |
| 应用开发 | Vue/Nuxt/UnoCSS 约定、自动导入控制、Storybook 组件测试 | [应用开发](references/app-development.md) |
| 库开发 | tsdown 打包、纯 ESM 发布、publint、API 快照 | [图书馆开发](references/library-development.md) |
| Monorepo | pnpm 工作区、集中式别名、Turborepo | [单倍体](references/monorepo.md) |
