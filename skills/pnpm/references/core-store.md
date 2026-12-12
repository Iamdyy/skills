---
name: pnpm-store
description: "内容可处理的存储系统,使pnpm快速且具有磁盘效率"
---

<a id="pnpm-store"></a>

# pnpm 存储

pnpm 使用一个内容可处理的存储器来保存磁盘空间并加速安装。所有软件包都在全球存储一次,并硬链接到工程中 。 `node_modules`.

<a id="how-it-works"></a>

## 如何运作

1. **全球存储**: 软件包下载到中央商店一次
2. **硬链接**: 项目链接到存储而不是复制文件
3. **可处理的内容**: 文件由内容散列存储, 调换相同的文件

<a id="storage-layout"></a>

### 存储布局

```
<store-dir>/                # Global content-addressable store (pnpm store path)
└── files/
    └── <hash>/             # Files stored by content hash

project/
└── node_modules/
    ├── .pnpm/              # Virtual store (hard links to global store)
    │   ├── lodash@4.17.21/
    │   │   └── node_modules/
    │   │       └── lodash/
    │   └── express@4.18.2/
    │       └── node_modules/
    │           ├── express/
    │           └── <deps>/  # Flat structure for dependencies
    ├── lodash -> .pnpm/lodash@4.17.21/node_modules/lodash
    └── express -> .pnpm/express@4.18.2/node_modules/express
```

<a id="store-commands"></a>

## 存储命令

```bash
# Show store location
pnpm store path

# Remove unreferenced packages
pnpm store prune

# Check lockfile packages for modifications (ERR_PNPM_MODIFIED_DEPENDENCY)
pnpm store status

# Add package (or tarballs) to store without installing
pnpm store add <pkg>
pnpm store add ./tarballs/*.tgz && pnpm install --offline --frozen-lockfile   # offline/sandboxed builds
```

- `store add` tarballs中: 当锁定文件条目名称相同时安装一个 package/version 和胸针的归档包,`integrity` 也许是 sha512/sha1 或未压缩焦油散列 `lockfile.integrityTarget: tar`。对于命名注册软件包,请在申报项目中运行。
- `store prune` 也删除已过期 `pnx` 缓存项,先删除软件包元数据缓存(`metadata*` dirs; 下次安装重新下载, 保留无法解码的索引条目(摘要中报告), (v12.7+) 删除私有 pnpm/runtime 使用全局虚拟存储器进行标记和扫描 `links/` 使用已注册的项目(符号链接在 `$(pnpm store path)/projects`; 由每个 `pnpm install` except `--frozen-store`/`enableModulesDir: false` without GVS, `--lockfile-only`, `--dry-run`; 如果没有注册项目链接 `links/`,它保持不变。

<a id="configuration"></a>

## 配置

Store/linker 设置居住于 `pnpm-workspace.yaml` (camelCase), not `.npmrc`.

<a id="store-location"></a>

### 存储位置

```yaml title="pnpm-workspace.yaml"
storeDir: ~/.local/share/pnpm/store
```

如果工程上方没有目录接受硬链接(代理沙盒,可写装订挂载),商店会倒回到 `node_modules/.pnpm-store` (工作空间根在一个工作空间中) 跨进程锁定以每个用户目录( ) 运行 。`$XDG_RUNTIME_DIR` 如果可以使用,否则 `/tmp`; `~/AppData/Local` 窗口上; 沙盒屏蔽 `/tmp` 可以设置 `XDG_RUNTIME_DIR` (共享商店的流程应当显示相同的值).

默认存储路径是 OS-specific (e.g. `~/.local/share/pnpm/store` 在Linux上, `~/Library/pnpm/store` 打开 macOS。用它来找到它 `pnpm store path`.

<a id="virtual-store"></a>

### 虚拟存储

虚拟存储( E)`.pnpm` in `node_modules`)包含与全球商店的硬链接:

```yaml title="pnpm-workspace.yaml"
virtualStoreDir: node_modules/.pnpm
virtualStoreDirMaxLength: 60   # lower this for long-path issues on Windows
nodeLinker: hoisted            # alternative flat layout
```

<a id="store-index-format-v1213"></a>

### 存储索引格式(v12.13+)

```yaml title="~/.config/pnpm/config.yaml"
storeIndexFormat: sqlite   # default: one index.db, local disk only
# storeIndexFormat: files  # one file per package in <store>/index; lock-free, for network stores shared by CI jobs
```

格式属于商店:一次 `index` dir 存在, 每个 pnpm 使用它; 已有 `index.db` 条目不结转( 重新下载) 。 通过删除切换返回 `index`. pnpm v11 无法读取 `files` stores.

<a id="disk-space-benefits"></a>

## 磁盘空间惠益

pnpm 保存显著的磁盘空间 :

- **Deduplication**: 同一软件包版本在所有项目中存储一次
- **内容复制**: 一次存储过不同包的相同文件
- **硬链接**: 没有复制,只是链接

<a id="check-disk-usage"></a>

### 检查磁盘使用情况

```bash
# Compare actual vs apparent size
du -sh node_modules        # Apparent size
du -sh --apparent-size node_modules  # With hard links counted
```

<a id="global-virtual-store"></a>

## 全球虚拟存储器

With `virtualStoreType: global`,项目跳过每个项目 `node_modules/.pnpm` 目录全部; 其 `node_modules` 仅包含一个共享虚拟存储器中的符号链接 。 `<store-path>/links/`,按下依赖图散列键。它是全局安装的默认值(% 1)`pnpm add -g`) only; `pnpm dlx`/`pnx` 已经 NOT 使用它( 每个 dlx 缓存项都保留自己的虚拟存储); 对于项目安装来说, 它仍然是 opt-in/experimental。每个项目 `node_modules/.pnpm` 仍然保存当前锁定文件并隐藏起伏的道具。 位置 : `<store-path>/links`,或设置 `globalVirtualStoreDir` (赢)或 `virtualStoreDir`。只应用 `nodeLinker: isolated`. 后继过程得到 `NODE_PATH` plus a `NODE_OPTIONS --import` 钩子这么高的外观工作 ESM 已经不再自动失效了 CI. See `features-global-virtual-store` 详细信息 和 Git-worktrees 多代理工作流程。

```yaml title="pnpm-workspace.yaml"
virtualStoreType: global    # canonical spelling
# enableGlobalVirtualStore: true   # equivalent, still works (virtualStoreType wins if both set)
```

<a id="node-linker-modes"></a>

## 节点链接模式

配置方式 `node_modules` 结构化(`nodeLinker` in `pnpm-workspace.yaml`):

```yaml title="pnpm-workspace.yaml"
nodeLinker: isolated   # default: symlinked virtual store (strict, no phantom deps)
# nodeLinker: hoisted  # flat node_modules (npm-like) for tools that dislike symlinks
# nodeLinker: pnp      # Plug'n'Play, no node_modules (set `symlink: false` too)
# nodeLinker: { type: loaded, excluded: [vitest] }   # experimental store loader, see below
```

<a id="isolated-mode-default"></a>

### 孤立模式( 默认)

- 严格依赖性解析
- 没有幽灵依赖关系
- 软件包只能访问已宣布的依赖性

<a id="hoisted-mode"></a>

### 同步模式

- Flat `node_modules` 像npm一样
- 对于与不支持符号链接的工具的兼容性
- 失去严格福利

<a id="loaded-linker-experimental-store-loader"></a>

### 装入的链接器(实验性仓库装载器)

`nodeLinker: { type: loaded }` 让节点加载 JS/JSON 直接从内容可地址的存储, 没有软件包在其中 `node_modules` (同时启用全局虚拟存储). Setting `nodeLinker` 替换整个配置源的值; env/CLI 接受 JSON (`PNPM_CONFIG_NODE_LINKER`, `--config.node-linker`).

```yaml title="pnpm-workspace.yaml"
nodeLinker:
  type: loaded
  excluded:       # exact names; all versions + their full dep trees are materialized as normal GVS packages
    - vitest
```

- Run `pnpm install`, then `pnpm run/test/exec` 照旧: pnpm 写 `node_modules/.pnpm/.store-manifest.json` and `.store-loader.mjs` 并预装加载器(子节点进程通过 `NODE_OPTIONS`。外边的pnm: `node --import ./node_modules/.pnpm/.store-loader.mjs app.mjs`.
- 要求节点24.18+(24.x)或26.2+,其他 `ERR_PNPM_LOADER_UNSUPPORTED_NODE`.
- 补丁软件包,运行时间(`node@runtime:`),且任何带有构建脚本的东西都必须实现(脚本包需要明确 `excluded` 选择,除非脚本被禁用;构建批准仍然适用)。
- 无法与 `symlink: false` or `nodePackageMap.mode` 除外 `off`删除旧的 `node_modules` 当切换模式时。文件为机器本地化:在移动工程后重新安装。
- 限制: 没有真实的文件系统( N)`__dirname`, `import.meta.url` 虚拟; `fs` 相关资产失效),无本地附加物; WASM, TypeScript, 或软件包内部连锁。 需要这些软件包的软件包必须放进去 `excluded`.

<a id="package-map-v1213"></a>

## 包图(v12.13+).

```yaml title="pnpm-workspace.yaml"
nodePackageMap:
  mode: off          # off (default) | write-only (write node_modules/.package-map.json) | load (also add --experimental-package-map to NODE_OPTIONS)
  # type: loose
```

替换已贬值 `nodeExperimentalPackageMap` (`true` = `mode: load`) and `nodePackageMapType`.

<a id="side-effects-cache"></a>

## 副效果缓存

缓存为本地模块构建输出( 默认启用) :

```yaml title="pnpm-workspace.yaml"
sideEffectsCache: true
sideEffectsCacheReadonly: false   # only read the cache, don't create it
```

<a id="read-only--frozen-store"></a>

## 只读 / 冻结存储

`frozenStore: true` lets `pnpm install` 运行在只读商店(九号商店,只读绑定挂载, OCI 层。对齐 `--offline --frozen-lockfile`;该商店必须包含所有内容,包括核准的构建产物。

```bash
pnpm install --frozen-store --offline --frozen-lockfile
```

冻结存储安装期间, 任何其它程序都不得修改存储( 不可移动读取绕过 SQLite 锁, 并可以报告一个错误的数据库 ) 。 缺少的构建失败 。 `ERR_PNPM_FROZEN_STORE_NEEDS_BUILD`,缺少内容目录 `ERR_PNPM_FROZEN_STORE_INCOMPLETE`。留待普通并行安装共享本地商店时使用。

<a id="shared-store-across-machines"></a>

## 共享存储跨机

For CI/CD,您可以共享商店:

```yaml
# GitHub Actions example
- uses: pnpm/action-setup@v4
  with:
    run_install: false

- name: Get pnpm store directory
  shell: bash
  run: echo "STORE_PATH=$(pnpm store path --silent)" >> $GITHUB_ENV

- uses: actions/cache@v4
  with:
    path: ${{ env.STORE_PATH }}
    key: ${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}
```

<a id="troubleshooting"></a>

## 排查问题

<a id="store-corruption"></a>

### 存储腐败
```bash
# Verify and fix store
pnpm store status
pnpm store prune
```

<a id="hard-link-issues-network-drives-docker"></a>

### 硬链接问题( 网络驱动器, Docker)
```yaml title="pnpm-workspace.yaml"
# auto (default): on Linux (v12) tries hardlink -> clone -> copy; macOS is clone-first (APFS)
packageImportMethod: copy       # copy | clone | clone-or-copy | hardlink
```

克隆与商店共享数据, 直到写入( 安全编辑 ) 。 将导入一个生命周期脚本或补丁 。 `clone-or-copy` under `auto`/`hardlink`/`clone`. On macOS pnpm 写有 4 个线程; 在机器上使用 Endpoint 安全软件尝试 `PNPM_MACOS_LINK_THREADS=0`.

> v12 更改: 在 Linux 上 `packageImportMethod: auto` 重联前的硬链接( 在 btrfs 上将实际时间减半 ) 。 使用 `clone` (or `clone-or-copy`)如果您在内部编辑文件 `node_modules`,因为一个硬链接文件 * 是商店的文件。

<a id="permission-issues"></a>

### 许可问题
```bash
# Fix store permissions (find the path with `pnpm store path`)
chmod -R u+w "$(pnpm store path)"
```

<!--
来源参考：
- https://pnpm.io/symlinked-node-modules-structure
- https://pnpm.io/cli/store
- https://pnpm.io/settings/store
- https://pnpm.io/settings/node-modules
- https://pnpm.io/global-virtual-store
- https://pnpm.io/store-loader
- https://pnpm.io/settings/store#storeindexformat
-->
