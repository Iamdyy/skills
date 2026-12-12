---
name: pnpm-workspaces
description: "Monorepo 支持管理多个软件包的工作空间"
---

<a id="pnpm-workspaces"></a>

# pnpm 工作空间

pnpm通过工作空间内置支持单体(多包寄存器).

<a id="setting-up-workspaces"></a>

## 设置工作空间

Create `pnpm-workspace.yaml` 在寄存器根位 :

```yaml
packages:
  # Include all packages in packages/ directory
  - 'packages/*'
  # Include all apps
  - 'apps/*'
  # Include nested packages
  - 'tools/*/packages/*'
  # Exclude test directories
  - '!**/test/**'
```

<a id="converting-from-workspaces"></a>

### 转换从 `workspaces`

如果有根的话 `package.json` has a `workspaces` 字段( 选项)npm/Yarn/Bun(没有) `pnpm-workspace.yaml`, `pnpm install` 创建一个具有相同模式的文件。 现有的文件永远不会更改( pnpm 警告不匹配); `--ignore-workspace` 跳过创建。

<a id="workspace-protocol"></a>

## 工作空间议定书

Use `workspace:` 引用本地软件包的协议 :

```json
{
  "dependencies": {
    "@myorg/utils": "workspace:*",
    "@myorg/core": "workspace:^",
    "@myorg/types": "workspace:~"
  }
}
```

<a id="protocol-variants"></a>

### 议定书的备选案文

| Protocol | Behavior | 原载: |
|----------|----------|--------------|
| `workspace:*` | 任意版本 | 实际版本(例如: `1.2.3`) |
| `workspace:^` | 兼容版本 | `^1.2.3` |
| `workspace:~` | 补丁版本 | `~1.2.3` |
| `workspace:^1.0.0` | 沉积范围 | `^1.0.0` |

<a id="filtering-packages"></a>

## 过滤软件包

使用特定软件包运行命令 `--filter`:

```bash
# By package name
pnpm --filter @myorg/app build
pnpm -F @myorg/app build

# By directory path
pnpm --filter "./packages/core" test

# Glob patterns
pnpm --filter "@myorg/*" lint
pnpm --filter "!@myorg/internal-*" publish

# All packages
pnpm -r build
pnpm --recursive build
```

<a id="dependency-based-filtering"></a>

### 基于依赖的过滤

```bash
# Package and all its dependencies
pnpm --filter "...@myorg/app" build

# Package and all its dependents
pnpm --filter "@myorg/core..." test

# Both directions
pnpm --filter "...@myorg/shared..." build

# Changed since git ref
pnpm --filter "...[origin/main]" test
pnpm --filter "[HEAD~5]" lint
```

Since v12.7.0, `[<since>]` 比较当前分支的合并基数和 `<since>` (未承诺的更改仍数;需要 Git 2.24+),以及目录版本更改 `pnpm-workspace.yaml` 标记受影响的项目被更改。选择器会被按顺序评估,所以以后的包含可以恢复先前删除的排除;如果第一个选择器是排除,则从所有项目开始过滤。 `--no-fail-if-no-match` overrides `failIfNoMatch: true`中设置默认值。 `testPattern` and `changedFilesIgnorePattern` (弦数组).

<a id="workspace-commands"></a>

## 工作空间命令

<a id="install-dependencies"></a>

### 安装依赖关系
```bash
# Install all workspace packages
pnpm install

# Add dependency to specific package
pnpm --filter @myorg/app add lodash

# Add workspace dependency
pnpm --filter @myorg/app add @myorg/utils
```

<a id="run-scripts"></a>

### 运行脚本
```bash
# Run in all packages with that script
pnpm -r run build

# Recursive run/exec/test are topologically ordered by default (--no-sort disables)
pnpm -r run build
pnpm -r --workspace-concurrency=1 run build   # one at a time

# Run in parallel
pnpm -r --parallel run test

# Stream output
pnpm -r --stream run dev
```

<a id="execute-commands"></a>

### 执行命令
```bash
# Run command in all packages
pnpm -r exec pwd

# Run in specific packages
pnpm --filter "./packages/**" exec rm -rf dist
```

<a id="workspace-settings"></a>

## 工作空间设置

配置在 `pnpm-workspace.yaml` using **camelCase** 密钥( 这些设置不再属于 `.npmrc`):

```yaml title="pnpm-workspace.yaml"
packages:
  - 'packages/*'

# Link workspace packages automatically
linkWorkspacePackages: true
# Prefer workspace packages over registry
preferWorkspacePackages: true
# Single lockfile for the whole workspace (recommended)
sharedWorkspaceLockfile: true
# Workspace protocol handling on publish
saveWorkspaceProtocol: rolling
# Concurrent workspace scripts (default: min(4, CPU cores), container CPU quota aware; <=0 = cores minus abs value)
workspaceConcurrency: 4
# Use root deps to resolve peers of all projects
resolvePeersFromWorkspaceRoot: true
# Scripts required in every project (else `pnpm -r run <name>` fails)
requiredScripts:
  - build
# Allow adding deps to the workspace root without -w
ignoreWorkspaceRootCheck: false
# Downgrade dependency-cycle warnings; also turns ERR_PNPM_TASK_CYCLE into a warning
ignoreWorkspaceCycles: false
```

> `linkWorkspacePackages: true` 链接一个工作空间项目,只当项目直接宣布; 中转的平程解析仍然来自包注册表。 使用 `deep` 将工作空间项目与子依赖性连接起来。

<a id="cross-project-task-graphs"></a>

### 跨项目任务图表

`pnpm -r run <script>` 列表中显示的依赖关系。 `tasks` (with `dependsOn`, `concurrencyGroups`, `priority`)并运行缓存 CI-style `pnpm pipeline`. See `features-task-orchestration`.

```yaml title="pnpm-workspace.yaml"
tasks:
  build:
    dependsOn: ['^build']   # build each workspace dependency first
  test:
    dependsOn: ['build']
```

<a id="per-package-configuration-packageconfigs"></a>

### 按包配置（packageConfigs）

没有每个子项目 `.npmrc` 文件。从根文件中设置特定软件包设置 :

```yaml title="pnpm-workspace.yaml"
packageConfigs:
  project-1:
    saveExact: true
  project-2:
    savePrefix: '~'
```

<a id="versioning--releases"></a>

## 版本发布( L)

pnpm 版本的工作空间 : `pnpm change` + `pnpm version -r` (参见特征版).

<a id="publishing-workspaces"></a>

## 出版工作空间

出版时, `workspace:` 协议转换 :

```json
// Before publish
{
  "dependencies": {
    "@myorg/utils": "workspace:^"
  }
}

// After publish
{
  "dependencies": {
    "@myorg/utils": "^1.2.3"
  }
}
```

Use `--no-git-checks` 用于从 CI:
```bash
pnpm publish -r --no-git-checks
```

<a id="best-practices"></a>

## 最佳实践

1. **使用工作空间协议** 内部依赖关系
2. **Enable `linkWorkspacePackages`** 用于自动链接
3. **使用共享锁文件** 用于一致性
4. **按依赖关系过滤** 用于确保正确秩序的构建
5. **使用目录** 用于共享外部依赖性版本(在本文件内定义)
6. **保留所有 pnpm 设置 `pnpm-workspace.yaml`** (camelCase), not `.npmrc`

<a id="example-project-structure"></a>

## 示例项目结构

```
my-monorepo/
├── pnpm-workspace.yaml
├── package.json
├── pnpm-lock.yaml
├── packages/
│   ├── core/
│   │   └── package.json
│   ├── utils/
│   │   └── package.json
│   └── types/
│       └── package.json
└── apps/
    ├── web/
    │   └── package.json
    └── api/
        └── package.json
```

<!-- 
来源参考：
- https://pnpm.io/workspaces
- https://pnpm.io/filtering
- https://pnpm.io/workspace-task-orchestration
- https://pnpm.io/cli/recursive
-->
