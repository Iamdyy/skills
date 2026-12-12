---
name: pnpm-ci-cd-setup
description: "优化连续集成和部署工作流程的pnpm"
---

<a id="pnpm-cicd-setup"></a>

# pnpm CI/CD 配置

使用pnpm的最佳做法 CI/CD 快速、可靠建设的环境。

> **CI 自动行为 :** 当pnpm检测到 a CI 换成环境 **冷冻锁文件** 模式自动( 选择退出 ) `--no-frozen-lockfile`; 强制或禁用检测 `ci` 设置)和 **在不兼容的锁文件上失败** 由更新的 pnpm 主写而不是重写 —— 保留 CI pnpm 版本与生成锁文件的版本同步。 全球虚拟存储自动失效 。 CI (没有温暖的缓存).

<a id="installing-pnpm-in-ci"></a>

## 正在安装 pnpm CI

On CI  在容器图像中运行工作的系统( GitLab) CI键盘管道,使用 **官方图像** `ghcr.io/pnpm/pnpm:<major>` 作为工作图像 : pnpm 已经打开 `PATH`, and `pnpm runtime set node lts -g` 安装 Node.js。对于自己的Dockerfile,复制 pnpm 输入: `COPY --from=ghcr.io/pnpm/pnpm:12 /opt/pnpm /opt/pnpm` (使用 `-alpine` 用于 musl 碱基的标记,然后是符号链接 `pnpm pn pnpx pnx` from `/opt/pnpm` into `/usr/local/bin`.

在 GitHub 动作( 有自己的动作) 之外的地方, 使用 **独立安装脚本**,绝不是 Corepack。首先将其保存到一个文件,并进行回放下载,所以失败的下载不会运行部分脚本 :

```sh
{ curl -fsSL https://get.pnpm.io/ -o /tmp/pnpm-install.sh \
  || curl -fsSL https://github.com/pnpm/get.pnpm.io/releases/latest/download/install.sh -o /tmp/pnpm-install.sh; } \
  && sh /tmp/pnpm-install.sh
```

- **没有 Node.js 所需数额** ——pnpm自成一体,可在之后安装运行时间(pnpm).`pnpm runtime set node lts -g`).
- **遵循项目的版本** - 靴子后,pnpm切换到 `packageManager`/`devEngines.packageManager` 首先用针,所以你不会针两次。
- 脚本集 `PNPM_HOME` 编辑 shell 配置文件 CI  从不重新装入——导出 `PNPM_HOME` 设置 `$PNPM_HOME/bin` on `PATH` yourself.

> 核心软件包安装 a JS 嘘,所以每一个 `pnpm` 呼叫开始 Node.js  首先运行 shim —— 每一个支付的费用 CI 很多引用,安装 pnpm 本身可以避免它。

<a id="cache-the-metadata-cache-too"></a>

### 也缓存元数据缓存

`pnpm cache path` 打印 pnpm 的元数据缓存目录 。 缓存它( 与商店一起) 也会缓存锁文件的校验日志, 让一个任务对照供应链政策重新检查一个未变的锁文件 — 一旦商店变暖, 安装成本将占主导地位 。

<a id="github-actions"></a>

## GitHub 动作

<a id="basic-setup"></a>

### 基本设置

```yaml
name: CI

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 10

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'

      - run: pnpm install --frozen-lockfile   # or: pnpm ci
      - run: pnpm test
      - run: pnpm build
```

> `pnpm ci` (aliases `clean-install`, `install-clean`) = `pnpm clean` + `pnpm install --frozen-lockfile`,是完全可复制的理想 CI 建设。

<a id="with-store-caching"></a>

### 用存储缓存

对于较大的项目,缓存 pnpm 商店 :

```yaml
- uses: pnpm/action-setup@v4
  with:
    version: 10

- name: Get pnpm store directory
  shell: bash
  run: |
    echo "STORE_PATH=$(pnpm store path --silent)" >> $GITHUB_ENV

- uses: actions/cache@v4
  name: Setup pnpm cache
  with:
    path: ${{ env.STORE_PATH }}
    key: ${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}
    restore-keys: |
      ${{ runner.os }}-pnpm-store-

- run: pnpm install --frozen-lockfile
```

> **Trust:** 仅限 cache/restore  在 * trusted * 任务之间的 pnpm 商店和缓存目录。 一个不信任的工作可以写入不可被信任的工作重复使用 。 它是 pnpm 信任域的一部分 。

<a id="matrix-testing"></a>

### 矩阵测试

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node: [18, 20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm test
```

<a id="gitlab-ci"></a>

## GitLab CI 配置

```yaml
image: node:20

stages:
  - install
  - test
  - build

variables:
  PNPM_HOME: /root/.local/share/pnpm
  PATH: $PNPM_HOME:$PATH

before_script:
  - corepack enable
  - corepack prepare pnpm@latest --activate

cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - .pnpm-store

install:
  stage: install
  script:
    - pnpm config set store-dir .pnpm-store
    - pnpm install --frozen-lockfile

test:
  stage: test
  script:
    - pnpm test

build:
  stage: build
  script:
    - pnpm build
```

## Docker

> **PATH:** 环球 pnpm 二进制 `$PNPM_HOME/bin`在 Docker 套装中 `ENV PATH="$PNPM_HOME/bin:$PATH"` (not `$PNPM_HOME`) 官方图像 `ghcr.io/pnpm/pnpm:<version|major|latest>` (德比亚瘦,或 `-alpine` 变体; pnpm + 捆绑 `node-gyp`,没有 Node.js) 已经设置 `PNPM_HOME=/pnpm` 财务报告和财务报告 PATH;通过 `pnpm runtime set node <ver> -g` or `devEngines.runtime` (`pnpm install` 下载).
>
> **总是复制 `pnpm-workspace.yaml`** (当有) `pnpm install`/`pnpm fetch`: 它持有工程设置和工作空间模式, 省略它可以更改安装或失败冻结的安装。 同时复制补丁和文件命名为 `include`.
>
> **构建 Kit 缓存挂载 :** 如果图像有运行时间从 `pnpm runtime set node -g`,不要挂过 `/pnpm/store`; mount `/var/cache/pnpm` 和通过 `--store-dir /var/cache/pnpm`.
>
> **`pnpm fetch` recipe:** `COPY pnpm-lock.yaml pnpm-workspace.yaml /app/`, `RUN pnpm fetch`之后,然后是 `COPY . /app` run `pnpm install --offline --frozen-lockfile` (比较只填充虚拟存储);使用单独的舞台 `pnpm fetch --prod` + `install --offline --frozen-lockfile --prod` 用于生产道具。

<a id="multi-stage-build"></a>

### 多层次构建

```dockerfile
# Build stage
FROM node:24-slim AS builder

# Enable corepack for pnpm
RUN corepack enable

WORKDIR /app

# Copy package files first for layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/*/package.json ./packages/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source and build
COPY . .
RUN pnpm build

# Production stage
FROM node:20-slim AS runner

RUN corepack enable
WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./
COPY --from=builder /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./

# Production install
RUN pnpm install --frozen-lockfile --prod

CMD ["node", "dist/index.js"]
```

<a id="optimized-for-monorepos"></a>

### 优化单曲

```dockerfile
FROM node:20-slim AS builder
RUN corepack enable
WORKDIR /app

# Copy workspace config
COPY pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy all package.json files maintaining structure
COPY packages/core/package.json ./packages/core/
COPY packages/api/package.json ./packages/api/

# Install all dependencies
RUN pnpm install --frozen-lockfile

# Copy source
COPY . .

# Build specific package
RUN pnpm --filter @myorg/api build
```

<a id="key-ci-flags"></a>

## CI 常用选项

### --frozen-lockfile

**总是使用在 CI.** 失败,如果 `pnpm-lock.yaml` 需要更新 :

```bash
pnpm install --frozen-lockfile
```

### --prefer-offline

可用时使用缓存软件包 :

```bash
pnpm install --frozen-lockfile --prefer-offline
```

### --ignore-scripts

跳过生命周期脚本以更快安装( 谨慎使用 ) :

```bash
pnpm install --frozen-lockfile --ignore-scripts
```

<a id="pinning-the-pnpm-version"></a>

## 固定 pnpm 版本

带线 `packageManager` (准确)或 `devEngines.packageManager` (范围, 解析版本存储在锁文件) :

```json
// package.json
{ "packageManager": "pnpm@10.0.0" }
```

独立安装脚本和 `pnpm/action-setup` 当版本管理是外部的时, 跳过此 pin 检查( )asdf/mise/Volta),设置 `pmOnFail: ignore` in `pnpm-workspace.yaml`,或与 `pnpm with current <cmd>`.

> 核心包装仍然有效,但已不再是推荐的 CI 路径( 它添加了一个 Node.js 向每个 `pnpm` 。优先选择上面的独立脚本。

<a id="monorepo-ci-strategies"></a>

## Monorepo 的 CI 策略

<a id="build-changed-packages-only"></a>

### 只构建已更改的软件包

```yaml
- name: Build changed packages
  run: |
    pnpm --filter "...[origin/main]" build
```

<a id="parallel-jobs-per-package"></a>

### 每个软件包的平行任务

```yaml
jobs:
  detect-changes:
    runs-on: ubuntu-latest
    outputs:
      packages: ${{ steps.changes.outputs.packages }}
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - id: changes
        run: |
          echo "packages=$(pnpm --filter '...[origin/main]' list --json | jq -c '[.[].name]')" >> $GITHUB_OUTPUT

  test:
    needs: detect-changes
    if: needs.detect-changes.outputs.packages != '[]'
    runs-on: ubuntu-latest
    strategy:
      matrix:
        package: ${{ fromJson(needs.detect-changes.outputs.packages) }}
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - run: pnpm install --frozen-lockfile
      - run: pnpm --filter ${{ matrix.package }} test
```

<a id="best-practices-summary"></a>

## 最佳做法摘要

1. **Use `pnpm ci` or `--frozen-lockfile`** in CI
2. **通过独立的脚本安装** (`get.pnpm.io/install.sh`而不是核心包装
3. **缓存 pnpm 商店和元数据缓存** (`pnpm cache path`),只跨过信任的工作.
4. **匹配 CI pnpm 主语** 给写锁文件的CI  在不兼容的锁文件上失败)
5. **Pin `packageManager`** (or `devEngines.packageManager`) in package.json
6. **Use `--filter`** 在单重置器中仅构建已改变的东西
7. **多阶段 Docker 构建**; set `PATH=$PNPM_HOME/bin:$PATH`

<!--
来源参考：
- https://pnpm.io/continuous-integration
- https://pnpm.io/docker
- https://pnpm.io/cli/ci
- https://pnpm.io/settings/other#ci
- https://pnpm.io/cli/cache-path
- https://github.com/pnpm/action-setup
-->

