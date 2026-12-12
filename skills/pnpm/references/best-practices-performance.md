---
name: pnpm-performance-optimization
description: "用于更快安装和更好性能的提示和技巧"
---

<a id="pnpm-performance-optimization"></a>

# pnpm 性能优化

pnpm默认速度很快,但这些优化可以使其更快.

<a id="install-optimizations"></a>

## 安装优化

<a id="use-frozen-lockfile"></a>

### 使用冻结的锁文件

当锁文件存在时跳过解析度 :

```bash
pnpm install --frozen-lockfile
```

速度更快是因为 pnpm 完全跳过解析阶段 。

<a id="prefer-offline-mode"></a>

### 偏好离线模式

可用时使用缓存软件包 :

```bash
pnpm install --prefer-offline
```

<a id="skip-optional-dependencies"></a>

### 跳过可选依赖

如果你不需要可选的道具:

```bash
pnpm install --no-optional   # or `optional: false` in pnpm-workspace.yaml
```

在pnpm 12, 时, `--force` 仍然跳过为其他平台构建的可选的解析器,除非 `forceIgnoresPlatform: true`; prefer `supportedArchitectures` 故意安装其他平台。

<a id="skip-scripts"></a>

### 跳过脚本

For CI 或当不需要脚本时:

```bash
pnpm install --ignore-scripts
```

**Caution:** 有些软件包要求邮箱脚本正确工作.

<a id="only-build-specific-dependencies"></a>

### 只构建特定依赖

Build-script批准为单一 `allowBuilds` 地图(替换) `onlyBuiltDependencies`/`neverBuiltDependencies`。只允许软件包运行安装脚本 :

```yaml title="pnpm-workspace.yaml"
allowBuilds:
  esbuild: true
  '@swc/core': true
  core-js: false      # explicitly skip
```

未列出的软件包被视为未经审查(默认锁定)。见 `features-supply-chain-security` 用于完整的建设-核准工作流程。

<a id="store-optimizations"></a>

## 存储优化

<a id="side-effects-cache"></a>

### 副效果缓存

缓存本地模块构建结果(默认启用) :

```yaml title="pnpm-workspace.yaml"
sideEffectsCache: true
```

此缓存后置脚本的结果, 加速后续安装 。 Object Form : `read`, `write`, `remote`, and `exclude` (v12.14.0) 对于其构建取决于pnpm不能按键的软件包,例如系统库:

```yaml title="pnpm-workspace.yaml"
sideEffectsCache:
  exclude: ['sharp@1.0.0 || 2.0.0', '@native/*']   # always built locally, never cached
```

搭建也可以通过机器共享 `sideEffectsCache.remote` 页:1 `remoteCache` 设置( v12.12.0; pnpr 服务器或 Turborepo 远程缓存) API 服务器,例如Vercel。发布和签名密钥只能设置在全局配置或插件中。

<a id="global-virtual-store"></a>

### 全球虚拟存储器

对于许多相同的repo(例如 git worktrees / 多重代理)的检出, 启用全局虚拟存储器, 所以每个项目的 `node_modules` 只是将符号链接到一个共享的商店中——几乎是零的每次检查费用。 CI。只应用 `nodeLinker: isolated`; `pnpm dlx`/`pnx` 别用它。

```yaml title="pnpm-workspace.yaml"
virtualStoreType: global
```

<a id="shared-store"></a>

### 共享存储

默认情况下,所有项目都使用单一的内容地址存储 :

```yaml title="pnpm-workspace.yaml"
storeDir: ~/.local/share/pnpm/store
```

好处:软件包下载一次,硬链接保存磁盘空间,缓存安装速度更快.

<a id="store-maintenance"></a>

### 存储维护

定期清理未使用的软件包 :

```bash
# Remove unreferenced packages
pnpm store prune

# Check store integrity
pnpm store status
```

<a id="workspace-optimizations"></a>

## 工作空间优化

<a id="parallel-execution"></a>

### 并行执行

并行运行工作空间脚本 :

```bash
pnpm -r --parallel run build
```

控制货币 :
```yaml title="pnpm-workspace.yaml"
workspaceConcurrency: 8
```

<a id="stream-output"></a>

### 流输出

见实时输出 :

```bash
pnpm -r --stream run build
```

<a id="filter-to-changed-packages"></a>

### 过滤到已更改的软件包

只构建改变的东西 :

```bash
# Build packages changed since main branch
pnpm --filter "...[origin/main]" run build
```

<a id="topological-order"></a>

### 地形顺序

在受抚养人之前建立依赖关系 :

```bash
pnpm -r run build
# Automatically runs in topological order
```

用于明确顺序的构件:
```bash
pnpm -r --workspace-concurrency=1 run build
```

<a id="network-optimizations"></a>

## 网络优化

Network/registry 设置是 camelCase 输入 `pnpm-workspace.yaml` (登记 URL 也可能进入) `registries`):

```yaml title="pnpm-workspace.yaml"
registries:
  default: https://registry.npmmirror.com/
fetchRetries: 3
fetchRetryMintimeout: 10000
fetchRetryMaxtimeout: 60000
networkConcurrency: 64          # auto: clamp(workers x 3, 64, 96)
httpProxy: http://proxy.company.com:8080
httpsProxy: http://proxy.company.com:8080
```

<a id="lockfile-optimization"></a>

## 锁定文件优化

<a id="single-lockfile-monorepos"></a>

### 单锁文件( Monorepos)

对所有软件包使用共享锁文件( 默认) :

```yaml title="pnpm-workspace.yaml"
sharedWorkspaceLockfile: true
```

Benefits:
- 单一的真相来源
- 更快的解析
- 整个工作空间的一致版本

<a id="lockfile-only-mode"></a>

### 仅锁定文件模式

仅更新未安装的锁文件 :

```bash
pnpm install --lockfile-only
```

<a id="benchmarking"></a>

## 基准测试

<a id="compare-install-times"></a>

### 比较安装时间

```bash
# Clean install
rm -rf node_modules pnpm-lock.yaml
time pnpm install

# Cached install (with lockfile)
rm -rf node_modules
time pnpm install --frozen-lockfile

# With store cache
time pnpm install --frozen-lockfile --prefer-offline
```

<a id="profile-resolution"></a>

### 配置分辨率

调试慢安装 :

```bash
# Verbose logging
pnpm install --reporter=append-only

# Debug mode
DEBUG=pnpm:* pnpm install
```

<a id="configuration-summary"></a>

## 配置摘要

Optimized `pnpm-workspace.yaml` 业绩:

```yaml title="pnpm-workspace.yaml"
# Install behavior
autoInstallPeers: true
sideEffectsCache: true
optimisticRepeatInstall: true

# Build approval (only what's necessary)
allowBuilds:
  esbuild: true
  '@swc/core': true

# Network
fetchRetries: 3
networkConcurrency: 64

# Workspace
workspaceConcurrency: 4

# Many checkouts of the same repo
virtualStoreType: global
```

<a id="quick-reference"></a>

## 快速引用

| Scenario | Command/Setting |
|----------|-----------------|
| CI 安装 | `pnpm ci` / `pnpm install --frozen-lockfile` |
| 离线开发 | `--prefer-offline` |
| 控制本地构建 | `allowBuilds` 地图 |
| 并行工作空间 | `pnpm -r --parallel run build` |
| 仅构建已更改 | `pnpm --filter "...[origin/main]" build` |
| 干净的存储 | `pnpm store prune` |
| Many worktrees/agents | `virtualStoreType: global` |

<!--
来源参考：
- https://pnpm.io/settings
- https://pnpm.io/cli/install
- https://pnpm.io/filtering
- https://pnpm.io/global-virtual-store
-->

