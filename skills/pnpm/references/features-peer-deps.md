---
name: pnpm-peer-dependencies
description: "用自动安装和解析规则处理同行依赖性"
---

<a id="pnpm-peer-dependencies"></a>

# pnpm 同伴依赖关系

pnpm 默认情况下有严格的对等依赖处理。 它提供了配置选项来控制对等依赖如何解决和报告 。

所有对等依赖设置都生活在其中 `pnpm-workspace.yaml` (camelCase). The `package.json#pnpm` 字段不再读取。

<a id="auto-install-peer-dependencies"></a>

## 自动安装端对等依赖

默认情况下( 自 v8 起 ), pnpm 自动安装缺失的非可选对等依赖 :

```yaml title="pnpm-workspace.yaml"
autoInstallPeers: true
```

关于相互冲突的要求(例如,一个Dep需要) `react@^16`, another `react@^17`),pnpm不安装任何内容,并打印一个警告 - 手动解决,或者选择加入范围 :

```yaml title="pnpm-workspace.yaml"
autoInstallPeersFromHighestMatch: true   # default false; joins ranges with ||, installs the highest match (react@17)
```

这也让 pnpm 解析缺失 required/optional 工作空间其他地方兼容版本的对等器(甚至包括 `autoInstallPeers: false`。缺失的可选对等点只有在工作空间已经有满意的版本(例如来自另一个工程的版本)的情况下才能解决。 devDependencies)为了禁用全工作空间的对等重用,设置两者 `autoInstallPeers` and `dedupePeerDependents` to `false`。解析的对等方不添加到您宣布的解析器中:如果脚本运行一个对等方的二进制,则直接声明。

<a id="strict-peer-dependencies"></a>

## 严格的同伴依赖关系

```yaml title="pnpm-workspace.yaml"
strictPeerDependencies: true   # default false
```

在严格时, 对树中缺失或无效的对等依赖命令失败 。

<a id="resolve-from-workspace-root"></a>

## 从工作空间根解析

```yaml title="pnpm-workspace.yaml"
resolvePeersFromWorkspaceRoot: true   # default; install shared peers once at the root
```

<a id="deduplicate-peers"></a>

## 复制端点

```yaml title="pnpm-workspace.yaml"
dedupePeerDependents: true   # default; share package instances across projects when peers match
dedupePeers: false           # version-only peer suffixes (name@version), fewer instances
addMissingPeerTypes: false   # v12.12+: every peer `foo` also gets optional peer `@types/foo` (@babel/core -> @types/babel__core)
```

`addMissingPeerTypes` 帮助 `enableGlobalVirtualStore`中,在项目中安装的类型在软件包旁边找不到。它修改了锁文件。

<a id="peer-dependency-rules"></a>

## 同伴扶养规则

`peerDependencyRules` 已贬值( 仍在工作): 它只在解析后保持沉默警告。 要更改已声明的对等区域, 解析会更改, 请使用 `overrides` with `:peer`:

```yaml title="pnpm-workspace.yaml"
overrides:
  'react:peer': '-'                  # remove the peer declaration (and its peerDependenciesMeta)
  'button@2>react:peer': '16 || 17'  # widen the declared peer range
  '@babel/*:peer': '*'
```

```yaml title="pnpm-workspace.yaml"
peerDependencyRules:
  ignoreMissing:
    - '@babel/*'
    - eslint
  allowedVersions:
    react: '17 || 18'
  allowAny:
    - '@types/*'
```

### ignoreMissing

对缺失的同伴依赖性进行禁止警告。模式:确切名称(`react`), scope (`@babel/*`), or `*` (不建议)。 不支持 `parent>peer` selectors.

```yaml title="pnpm-workspace.yaml"
peerDependencyRules:
  ignoreMissing:
    - '@babel/*'
    - eslint
    - webpack
```

### allowedVersions

允许以其他方式警告的特定版本。 `parent>peer`.

```yaml title="pnpm-workspace.yaml"
peerDependencyRules:
  allowedVersions:
    react: '17'
    'button@2>react': '17'   # only when react is a peer of button@2
```

### allowAny

解析来自任何版本的匹配端点, 忽略所声明的范围。 仅命名或 glob( 无) `parent>peer`).

```yaml title="pnpm-workspace.yaml"
peerDependencyRules:
  allowAny:
    - '@types/*'
    - eslint
```

<a id="adding-peer-dependencies-via-packageextensions"></a>

## 通过对等依赖添加 packageExtensions

声明添加缺失的对等依赖 JS:

```yaml title="pnpm-workspace.yaml"
packageExtensions:
  problematic-package:
    peerDependencies:
      react: '*'
```

对于条件逻辑,请使用 a `readPackage` 钩入 `.pnpmfile.mjs` instead.

<a id="peer-dependencies-in-workspaces"></a>

## 工作空间中的同伴依赖关系

工作空间包可以满足对等依赖性 :

```json
// packages/app/package.json
{
  "dependencies": {
    "react": "^18.2.0",
    "@myorg/components": "workspace:^"
  }
}

// packages/components/package.json  
{
  "peerDependencies": {
    "react": "^17.0.0 || ^18.0.0"
  }
}
```

工作空间 `app` provides `react` 满足的 `components`' 对同伴的依赖。

<a id="common-scenarios"></a>

## 常见情况

<a id="monorepo-with-shared-react"></a>

### 带有共享反应的 Monorepo

```yaml
# pnpm-workspace.yaml
catalog:
  react: ^18.2.0
  react-dom: ^18.2.0
```

```json
// packages/ui/package.json
{
  "peerDependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  }
}

// apps/web/package.json
{
  "dependencies": {
    "react": "catalog:",
    "react-dom": "catalog:",
    "@myorg/ui": "workspace:^"
  }
}
```

<a id="suppress-eslint-plugin-warnings"></a>

### 禁止 ESLint 插件警告

```yaml title="pnpm-workspace.yaml"
peerDependencyRules:
  ignoreMissing:
    - eslint
    - '@typescript-eslint/parser'
```

<a id="allow-multiple-major-versions"></a>

### 允许多个主要版本

```yaml title="pnpm-workspace.yaml"
peerDependencyRules:
  allowedVersions:
    webpack: '4 || 5'
    postcss: '7 || 8'
```

<a id="debugging-peer-dependencies"></a>

## 调试对等依赖

```bash
# Report unmet/missing peers from the lockfile (exit code 1 on issues; bare `pnpm peers` = check)
pnpm peers check            # also: --json, -r (all workspace projects), -g, --lockfile-only

# See why a package is installed
pnpm why <package>

# Check dependency tree
pnpm list --depth=Infinity
```

<a id="best-practices"></a>

## 最佳实践

1. **Keep `autoInstallPeers` on** 方便( v8+ 中的默认)
2. **Use `peerDependencyRules`** 而不是粗略的警告,
3. **禁用文档警告** 解释为什么他们安全
4. **保持对等距离宽度** 在图书馆(例如: `"react": "^17 || ^18"`)
5. **Run `pnpm peers check`** 输入 CI 以捕捉对等回归

<!--
来源参考：
- https://pnpm.io/settings#peerdependencyrules
- https://pnpm.io/settings#autoinstallpeers
- https://pnpm.io/cli/peers
-->

