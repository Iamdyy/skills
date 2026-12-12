---
name: migration-to-pnpm
description: "从 npm 或 Yarn 移到 pnpm , 摩擦最小"
---

<a id="migration-to-pnpm"></a>

# 向 pnpm 的迁移

将现有项目从npm或Yarn迁移到pnpm的指南,加上升级pnpm v10 → v11和v11 → v12.

<a id="upgrading-pnpm-v11--v12"></a>

## 升级 pnpm v11 → v12

pnpm 12(可执行,无) Node.js 需要运行)读作相同 `pnpm-lock.yaml`, `pnpm-workspace.yaml`,而存储为 v11 - 升级不是迁移,也没有代码。如果在 v10 上还存在,请先做 v10 – v11 (其代码应用) 。

```sh
pnpm self-update 12   # also updates the packageManager/devEngines.packageManager pin
```

如果你用另一种方式安装pnpm, 更新标针, 否则pnpm 12运行绑定的pnpm 11. `pnpm install`,修改已报告的设置,提交 `package.json` 和锁文件。行为更改以检查 :

- **Unrecognized `pnpm-workspace.yaml` 设置失败** (`ERR_PNPM_UNRECOGNIZED_WORKSPACE_SETTINGS`) 当工程将一个 pnpm 版本标注在运行中的版本上时, 它会满足( 仍是一个警告 ) 。 `confirmModulesPurge` 被拒绝。 `pnpm config` 永远不会失败。
- **布尔旗 + 单独值被拒绝**: use `--frozen-lockfile=false` / `--no-frozen-lockfile`, not `--frozen-lockfile false`.
- **Git 依赖分辨率 :** GitHub/GitLab/Bitbucket 指定者通过主机解决 HTTPS URL 和pnpm 从来没有记录 SSH URL (没有网络检测) 旧的 `git@...` 锁文件条目仅在重新解析时更改( L)`pnpm update <pkg>`). Private SSH: `git config --global url."git@github.com:".insteadOf https://github.com/`.
- **pnpmfile 钩 :** `importPackage` 未运行( 使用 `packageImportMethod`); `filterLog` 以警告忽略(使用) `loglevel`).
- **`engineStrict`** 通过正则到达不兼容的软件包时失败 `dependencies` 甚至在可选的树下; `--no-runtime`/`runtime: false` 它检查根 `engines.node` 打击在役者 Node.js.
- **正在命名软件包 manager/runtime 安装工具**,而不是 npm 软件包 : `pnpm add -g yarn`, `pnx node@22`. `yarn@npm:yarn@1.22.22` 仍然安装软件包。
- **Global `node`/`deno`/`bun` 跟着工程的钉子** (`devEngines.runtime`, `engines.runtime`, `.node-version`, `.nvmrc`。选择退出 `globalShims: false` （全局配置）或 `PNPM_SHIM_BYPASS=1`.
- **全局命令在 `sudo` fail** (`ERR_PNPM_SUDO_NOT_SUPPORTED`): `setup`, `self-update`, `add --global`.
- **TLS:** 使用该 OS 证书存储( 回落: 捆绑的 Mozilla CAS ) ; `ca`/`cafile` 仍为覆没. **`maxsockets`** 不再默认为50;仅 `networkConcurrency` 直接连接( 近似: 50% 来源) 。
- **`shellEmulator`** 使用 pnpm 内置 shell( 部分) `${NAME:=word}` 窗体为文字; 无法解析的脚本失败 `ERR_PNPM_EXECUTOR_SHELL_EMULATOR_PARSE`). **`scriptsPrependNodePath`** 被忽略 。
- **`packageImportMethod: auto` 首先在 Linux 上建立硬链接** (是克隆第一) 设定 `clone` 打开 btrfs/xfs 以保留复制写作。
- **环形依赖图** 给定锁文件; 第一次重解安装可能会重写循环对等变体一次。 冻结安装不会受到影响。
- **`pnpm dlx`/`pnx` 不使用全局虚拟存储。**
- **`pnpm pack-app`** 嵌入层 Node.js 25.5.0 除非 `--runtime`/`pnpm.app.runtime` 已经设定。 `--frozen-store` 没有 Node.js 版本要求。

<a id="upgrading-pnpm-v10--v11"></a>

## 升级 pnpm v10 → v11

v11 改变配置的读取方式。 大部分是机械的 —— 运行代码 :

```bash
cd /path/to/project
pnx codemod run pnpm-v10-to-v11   # pnpx on pnpm v10
```

自动编码器 :

- **Moves `package.json#pnpm` 设置为 `pnpm-workspace.yaml`** (the `pnpm` 字段已不读 。
- **Splits `.npmrc`**: 仅 auth/registry 设置停留在 `.npmrc`; 每一个其他密钥移动到 `pnpm-workspace.yaml` as **camelCase** (e.g. `node-linker` → `nodeLinker`。每个次级项目 `.npmrc` 文件变为 `packageConfigs["<name>"]`.
- **合并构建设置** (`onlyBuiltDependencies`, `neverBuiltDependencies`, `ignoredBuiltDependencies`, `onlyBuiltDependenciesFile`)变成一个 `allowBuilds: { name: true|false }` map.
- **Replaces** `managePackageManagerVersions`/`packageManagerStrict`/`packageManagerStrictVersion` with `pmOnFail: download|ignore|warn|error`.
- **Renames** `allowNonAppliedPatches` → `allowUnusedPatches`, `auditConfig.ignoreCves` → `auditConfig.ignoreGhsas`.
- **Converts** `useNodeVersion` → `devEngines.runtime`,和颠峰 `packageManager`.

手动跟踪( 不可自动调试) :

- Convert `CVE-…` 身份证到 `GHSA-…` in `auditConfig.ignoreGhsas`.
- `ignorePatchFailures` 删除 —— 失败的补丁现在总是丢出 。
- `npm_config_*` (原始内容存档于2019-03-21) (英语). Env vars – `pnpm_config_*` (CI, shell 简介, Docker).
- `pnpm link <name>` · 使用路径( E)`pnpm link ./foo`); `pnpm link --global` → `pnpm add -g .`.
- `pnpm install -g` (无参数)和 `pnpm server` removed.
- A `package.json` 以内置方式命名的脚本(例如. `clean`, `deploy`)现在阴影内置 `pnpm <name>`; 见 built-in/script  在脚本中命名冲突列表。
- Docker 图像必须复制 `pnpm-workspace.yaml` （若存在）之后、在以下步骤之前： `pnpm install`.

<a id="migrating-from-npm--yarn"></a>

## 从 npm / Yarn 迁移

<a id="quick-migration"></a>

## 快速迁移

<a id="from-npm"></a>

### 从npm

```bash
# Remove npm lockfile and node_modules
rm -rf node_modules package-lock.json

# Install with pnpm
pnpm install
```

<a id="from-yarn"></a>

### 从雅恩

```bash
# Remove yarn lockfile and node_modules
rm -rf node_modules yarn.lock

# Install with pnpm
pnpm install
```

<a id="import-existing-lockfile"></a>

### 导入已存在的锁文件

pnpm 可以导入已有的锁文件 :

```bash
# Import from npm or yarn lockfile
pnpm import

# This creates pnpm-lock.yaml from:
# - package-lock.json (npm)
# - yarn.lock (yarn)
# - npm-shrinkwrap.json (npm)
```

<a id="handling-common-issues"></a>

## 处理共同问题

<a id="phantom-dependencies"></a>

### 幽灵依赖

pnpm 对依赖性很严格。如果代码导入一个不包含的软件包 `package.json`,它会失败。

**Problem:**
```js
// Works with npm (hoisted), fails with pnpm
import lodash from 'lodash' // Not in dependencies, installed by another package
```

**Solution:** 明确添加缺失的依赖性 :
```bash
pnpm add lodash
```

<a id="missing-peer-dependencies"></a>

### 缺少对等依赖

pnpm 默认报告对等依赖性问题 。

**Option 1:** 让 pnpm 自动安装( V8+ 中的默认) :
```yaml title="pnpm-workspace.yaml"
autoInstallPeers: true
```

**Option 2:** 手动安装 :
```bash
pnpm add react react-dom
```

**Option 3:** 如果可以接受,可发出禁止警告:
```yaml title="pnpm-workspace.yaml"
peerDependencyRules:
  ignoreMissing:
    - react
```

<a id="symlink-issues"></a>

### 共联问题

部分工具不支持符号链接，可改用提升模式：

```yaml title="pnpm-workspace.yaml"
nodeLinker: hoisted
```

或挂起特定包:

```yaml title="pnpm-workspace.yaml"
publicHoistPattern:
  - '*eslint*'
  - '*babel*'
```

<a id="native-module-rebuilds"></a>

### 原生模块重建

如果本地模块失败, 请尝试 :

```bash
# Rebuild all native modules
pnpm rebuild

# Or reinstall
rm -rf node_modules
pnpm install
```

<a id="monorepo-migration"></a>

## 莫诺雷波移徙

<a id="from-npm-workspaces"></a>

### 从 npm 工作空间

1. Create `pnpm-workspace.yaml`:
   ```yaml
   packages:
     - 'packages/*'
   ```

2. 更新使用工作空间协议的内部依赖性 :
   ```json
   {
     "dependencies": {
       "@myorg/utils": "workspace:^"
     }
   }
   ```

3. Install:
   ```bash
   rm -rf node_modules packages/*/node_modules package-lock.json
   pnpm install
   ```

<a id="from-yarn-workspaces"></a>

### 从 Yarn 工作空间

1. 删除 Yarn 特定文件 :
   ```bash
   rm yarn.lock .yarnrc.yml
   rm -rf .yarn
   ```

2. 创建 `pnpm-workspace.yaml`，使其与 package.json 中的 `workspaces` 配置一致：
   ```yaml
   packages:
     - 'packages/*'
   ```

3. Update `package.json` - 如果不需要,删除Yarn工作空间配置:
   ```json
   {
     // Remove "workspaces" field (optional, pnpm uses pnpm-workspace.yaml)
   }
   ```

4. 转换工作空间引用 :
   ```json
   // From Yarn
   "@myorg/utils": "*"
   
   // To pnpm
   "@myorg/utils": "workspace:*"
   ```

<a id="from-lerna"></a>

### 从莱娜那里

pnpm 可以取代 Lerna 用于大多数使用的案例 :

```bash
# Lerna: run script in all packages
lerna run build

# pnpm equivalent
pnpm -r run build

# Lerna: run in specific package
lerna run build --scope=@myorg/app

# pnpm equivalent  
pnpm --filter @myorg/app run build

# Lerna: publish
lerna publish

# pnpm: use changesets instead
pnpm add -Dw @changesets/cli
pnpm changeset
pnpm changeset version
pnpm publish -r
```

<a id="configuration-migration"></a>

## 配置迁移

只保留 **auth/registry** in `.npmrc`; 将所有其它内容放入 `pnpm-workspace.yaml` (camelCase).

```ini title=".npmrc (auth only, gitignored)"
//registry.npmjs.org/:_authToken=${NPM_TOKEN}
//npm.myorg.com/:_authToken=${MYORG_TOKEN}
```

```yaml title="pnpm-workspace.yaml"
registries:
  default: https://registry.npmjs.org/
  '@myorg': https://npm.myorg.com/
autoInstallPeers: true
strictPeerDependencies: false
```

<a id="scripts-migration"></a>

### 脚本迁移

大多数脚本工作不变。 更新 pnpm 特定模式 :

```json
{
  "scripts": {
    // npm: recursive scripts
    "build:all": "npm run build --workspaces",
    // pnpm: use -r flag
    "build:all": "pnpm -r run build",
    
    // npm: run in specific workspace  
    "dev:app": "npm run dev -w packages/app",
    // pnpm: use --filter
    "dev:app": "pnpm --filter @myorg/app run dev"
  }
}
```

<a id="cicd-migration"></a>

## CI/CD 迁移

Update CI 配置 :

```yaml
# Before (npm)
- run: npm ci

# After (pnpm)
- uses: pnpm/action-setup@v4
- run: pnpm install --frozen-lockfile   # or: pnpm ci
```

添加为 `package.json` 用于核心软件包 :
```json
{
  "packageManager": "pnpm@10.0.0"
}
```

<a id="gradual-migration"></a>

## 逐渐迁移

对于大型项目,逐步迁移:

1. **开始 CI**: 使用 pnpm 输入 CI,保留 npm/yarn 当地
2. **Add pnpm-lock.yaml**: Run `pnpm import` 创建锁文件
3. **彻底测试**:确保与pnpm一起建设工作
4. **更新文档**: Update README, CONTRIBUTING
5. **删除旧文件**: 在团队收养后删除旧的锁文件

<a id="rollback-plan"></a>

## 退缩计划

如果移徙造成问题:

```bash
# Remove pnpm files
rm -rf node_modules pnpm-lock.yaml pnpm-workspace.yaml

# Restore npm
npm install

# Or restore Yarn
yarn install
```

将旧的锁文件保存在git历史中,以方便回滚.

<!--
来源参考：
- https://pnpm.io/migration
- https://pnpm.io/migration-v11
- https://pnpm.io/cli/import
- https://pnpm.io/configuring
-->

