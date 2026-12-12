---
name: setting-up
description: "项目设置文件包括.gitignore, GitHub 动作工作流程, npm OIDC 值得信赖的出版,以及 VS 代码扩展。 初始化新项目或添加时使用 CI/editor/release 调伏."
---

<a id="project-setup"></a>

# 项目设置

从 [antfu/starter-ts](https://github.com/antfu/starter-ts); 下方的文件镜像它.

<a id="gitignore"></a>

## .吉蒂格诺尔

创建时间 `.gitignore` 未显示 :

```
*.log
*.tgz
.cache
.DS_Store
.eslintcache
.githooks
.idea
.env
.nuxt
.temp
.output
.turbo
cache
coverage
dist
lib-cov
logs
node_modules
skills/npm-*
temp
```

<a id="github-actions"></a>

## GitHub 动作

设置新工程时添加这些工作流程。 如果工作流程已经存在, 请跳过。 全部使用 [sxzz/workflows](https://github.com/sxzz/workflows) 可重复使用的工作流程。

<a id="autofix-workflow"></a>

### 自动固定工作流程

**`.github/workflows/autofix.yml`** - 自动固定在公关上:

```yaml
name: autofix.ci

on: [pull_request]

jobs:
  autofix:
    uses: sxzz/workflows/.github/workflows/autofix.yml@main
    permissions:
      contents: read
```

<a id="ci-workflow"></a>

### CI 工作流

**`.github/workflows/ci.yml`** - 检查一下 push/PR:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions: {}

jobs:
  unit-test:
    uses: sxzz/workflows/.github/workflows/unit-test.yml@main
```

<a id="release-workflow"></a>

### 释放工作流程

**`.github/workflows/release.yml`** - 在标签上公布(仅包括图书馆项目):

```yaml
name: Release

on:
  push:
    tags:
      - 'v*'

jobs:
  release:
    uses: sxzz/workflows/.github/workflows/release.yml@main
    with:
      publish: true
    permissions:
      contents: write
      id-token: write
```

<a id="publishing-with-npm-trusted-publishing-oidc"></a>

## 以 npm 方式出版OIDC)

Prefer [npm 信任的出版](https://docs.npmjs.com/trusted-publishers) 长寿的 `NPM_TOKEN` 机密。上面的工作流程以短命的 GitHub 认证 OIDC 符号( A)`id-token: write`),所以没有泄漏或旋转,每一次发布都是建立在. CI  从一个标记的 提交。

每个软件包的一次性设置 :

1. Run `pnpm publish` 本地端, 所以软件包存在于 npm 上 。
2. Open `https://www.npmjs.com/package/<name>/access` 并链接 GitHub 仓库 + `release.yml` 作为可信赖的出版商的工作流程.

之后,我们... `nr release` (`bumpp`) 击出版本、提交、标记和推;标记触发器 `release.yml`,它出版。从不添加 `NPM_TOKEN` 对新项目保密,而不要运行 `npm publish` 从本地机器上释放出来

<a id="vs-code-extensions"></a>

## VS 代码扩展

配置在 `.vscode/extensions.json`:

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "antfu.pnpm-catalog-lens",
    "antfu.iconify",
    "antfu.unocss",
    "antfu.slidev",
    "vue.volar"
  ]
}
```

| Extension | 说明 |
|-----------|-------------|
| `dbaeumer.vscode-eslint` | 用于衬里和格式化的 ESLint 集成 |
| `antfu.pnpm-catalog-lens` | 显示 pnpm 目录版本的内含提示 |
| `antfu.iconify` | 图标预览和自动完成 |
| `antfu.unocss` | UnoCSS 智能和语法加亮 |
| `antfu.slidev` | 幻灯片预览和语法加亮 |
| `vue.volar` | Vue 语言特征 |
