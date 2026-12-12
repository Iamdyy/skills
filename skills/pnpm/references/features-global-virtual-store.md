---
name: pnpm-global-virtual-store
description: "用于共享节点_模块、 git- worktree 多代理设置、 孤立的全局软件包、 项目感知全局 bins、 shims 和其他软件包管理器的全球虚拟存储"
---

<a id="global-virtual-store-git-worktrees-global-packages--shims"></a>

# Global Virtual Store, Git Workstrees, Global 套件 & Shims 全球虚拟存储器

<a id="global-virtual-store"></a>

## 全球虚拟存储

默认情况下,每个项目都有自己的 `node_modules/.pnpm` 包含与内容可地址存储的硬链接的虚拟存储 。 **全球虚拟存储** 启用, pnpm 保留一个共享虚拟存储器 `<store-path>/links/` (发现它通过 `pnpm store path`,或者在 `virtualStoreDir` )和每个项目 `node_modules` 仅包含 **symlinks** 进入它。

```yaml title="pnpm-workspace.yaml"
virtualStoreType: global    # enableGlobalVirtualStore: true is equivalent
```

```
# Default (per-project .pnpm with hard links)
project-a/node_modules/lodash -> .pnpm/lodash@4.17.21/node_modules/lodash

# Global virtual store (symlink to shared location)
project-a/node_modules/lodash -> <store>/links/@/lodash/4.17.21/<hash>/node_modules/lodash
project-b/node_modules/lodash -> <store>/links/@/lodash/4.17.21/<hash>/node_modules/lodash  # same target
```

- **包身份=依赖图的散列.** 两个相同的项目 `lodash@4.17.21` 和完全相同的目录(NixOS-tyle)上相同的中转树点。不同的对等点 QQ 单独的条目。
- 没有将软件包链接到每个项目 `.pnpm`;它只持有项目当前的锁文件以及隐藏的升起的Deps.
- **每个项目费用近零** and **即时安装** 一旦一个版本在商店。
- 它是全局安装的默认值( E) :`pnx` (b) 不使用该软件; **project** 安装它仍然 **opt-in/experimental**.

<a id="limitations"></a>

### 限制

- **CI:** 自动残疾(没有温暖缓存可从中受益)。
- **Trust:** 该商店是共享的可写状态——只供相互信任使用 projects/users/jobs; 以文件系统权限保护路径.
- **ESM hoisting:** 依赖 `NODE_PATH`,而节点忽略了 ESM 进口。 pnpm-喷发工艺(`run`, `exec`,生命周期脚本)也得到一个 `NODE_OPTIONS --import` 解析钩子恢复下方的检查 ESM. A `node` 开始在外pnpm 不明白它,和 `extendNodePath: false` 禁用整个机制——以 `packageExtensions` (or `@pnpm/plugin-esm-node-path`如果它们必须解决任何一种问题。

<a id="git-worktrees-for-multi-agent-development"></a>

## Git 工作树促进多代理开发

Git worktrees 让你同时检查很多分支, 每一个在自己的目录中,共享一个 `.git` 对象存储 。 结合全局虚拟存储, 每个工作树都完全可以运行 `node_modules` 在磁盘上几乎是免费的 —— 用于运行多功能的理想 AI 特工平行行动

```sh
# Bare repo as the hub, one worktree per branch/agent
git clone --bare https://github.com/your-org/your-monorepo.git your-monorepo
cd your-monorepo
git worktree add ./main main
git worktree add ./feature-auth feat/auth
git worktree add ./fix-api fix/api-error
```

```yaml title="pnpm-workspace.yaml"
packages:
  - 'packages/*'
virtualStoreType: global
```

```sh
cd main && pnpm install            # first install fills the global store
cd ../feature-auth && pnpm install # subsequent worktrees: nearly instant, just symlinks
```

每一个工作树都有自己的 `node_modules` 树( 这样代理可以在不同分支上安装不同版本而不发生冲突), 但是所有软件包的内容都来自共享的商店 。 删除工作树 。 `git worktree remove ./feature-auth`.

> 假设全部 worktrees/agents 共享相同的信任边界。

<a id="global-packages-v11-isolated-installs"></a>

## 全局软件包( v11 孤立安装)

`pnpm add -g` 在 v11 中重新设计了隔离。每个全球安装的软件包( 或组) 都会有自己的安装目录 `package.json`, `node_modules/`,并锁定文件,因此全球工具无法通过 peer/hoisting 冲突。安装存储于 `{pnpmHomeDir}/global/v11/{hash}/` 并共享全球虚拟存储。

```sh
pnpm add -g typescript prettier      # space-separated = separate isolated installs each
pnpm add -g eslint,prettier          # comma-separated = ONE shared install group
pnpm remove -g eslint                # removes only eslint's group
pnpm add -g --allow-build=esbuild esbuild   # pre-approve build scripts
pnpm list -g                         # always works at depth 0
pnpm bin -g                          # global bin dir = $PNPM_HOME/bin
```

- `pnpm install -g` (无参数)是 **not** 支持的 - 使用 `pnpm add -g <pkg>`.
- `pnpm add -g <pkg>` **替换每个含有 `<pkg>`**: after `pnpm add -g eslint`, the `eslint,prettier` 组已消失( 高级及其套件也将消失 ) 。 重新添加整个组( R)`pnpm add -g eslint,prettier`)或使用 `pnpm update -g`.
- 无法全局安装 : pnpm 本身 (`ERR_PNPM_GLOBAL_PNPM_INSTALL`, use `pnpm self-update`),一个其本 a `pnpm shim` 已提供( 已提供 )`ERR_PNPM_GLOBAL_BIN_CONFLICT`), `crate:`/彼菩萨道品. `pnpm add -g rust` 安装 Rust 工具链, 而不是 npm `rust` package.
- `pnpm outdated -g` and `pnpm approve-builds -g` 在下一个全球清理5分钟以上的孤儿安装 dirs add/update/`self-update`. With `virtualStoreType: project`,每个组保留自己的 `node_modules/.pnpm`.
- 二进制 `$PNPM_HOME/bin` (not `$PNPM_HOME` 直接运行 。 `pnpm setup` 升级后穿上 PATH.
- 在全球注册本地软件包的套件 `pnpm add -g .` (replaces `pnpm link --global`).
- `pnpm list -g --depth=<n>` (n>0)只为单个安装组工作.

<a id="project-aware-global-bins-v12"></a>

## 了解项目的全球垃圾桶(v12)

全球安装 `node`/`deno`/`bun` (和任何shimmed工具) 运行该版本 **当前项目** pins —— 没有版本管理器, 没有 shell hooks. pnpm 步行到提供命令的最近项目:

- **Runtimes** (`node`/`deno`/`bun`:只有运行时的针数(`devEngines.runtime`, then `engines.runtime`; for `node` 自第12.7.0号《公约》以来 `.node-version`/`.nvmrc`,见下文);该版本按需下载到全球虚拟存储。 `node` 你跑起来。
- **软件包管理器** (`npm`/`yarn`/`bun`,v12.0.0-rc.6):该项目的 `packageManager`/`devEngines.packageManager` 针数和pnpm 供给它。
- **任何其他软件包 :** 项目的 `node_modules/.bin/<name>`.

`.node-version`/`.nvmrc` (v12.7.0):最近宣布a的目录 Node.js 运行时间胜负; 在一个目录内 `package.json` > `.node-version` > `.nvmrc`. Accepts a version/range (可选) `v`), `node`, `stable`, `lts/*`, `lts/<codename>`; 注释被忽略; nvm 仅值 (`system`, `default`,自定义别名)被忽略并算作无标注.

如果项目不提供任何(或者搜索被拒绝),则全局版本运行——发送永远不会使命令失败.

**Trust:** 在默认情况下 `auto` 政策 已签名的稳定 Node.js 和从 npm 注册中解析的包管理针(签名-核实,例如) `yarn@1`, `npm`)静悄悄的切换;其他一切(Deno,Bun,预释,普通包)每项目询问一次+每个二进制,记住机器-局部. CI (非交互)总是使用全局版本。设置 `globalShims` 政策 `prompt` or `always` 改变这一点; `PNPM_SHIM_BYPASS=1` 绕过一个命令。

运行时间 : Rust工具链 shims(`cargo`, `rustc`,... 继项目的工具链文件之后)和全球安装的软件包管理器默认参与;允许其他人通过 `globalShims` (只使用全局配置,按下包名作为键),然后重新安装软件包:

```yaml title="~/.config/pnpm/config.yaml"
globalShims:
  typescript: true
```

<a id="shims-for-tools-not-installed-globally-pnpm-shim"></a>

### 用于未在全球安装的工具的Shims(`pnpm shim`)

```bash
pnpm shim add yarn      # links a `yarn` that runs whatever the current project pins
pnpm shim ls
pnpm shim rm yarn
```

shim没有全球安装的背后;它的存在纯粹是为了让项目决定。从未作为副作用创建 。 `pnpm setup`/安装(它的阴影) PATH 由于 v12. 3. 0 , 每一个项目意识到的全局命令 pnpm 写作都是每个平台上的本地可执行文件( ) 。`.exe` 在视窗上,不 `.cmd`/`.ps1`).

添加( A) `bun` 作为运行时间( 不是软件包管理器) 使用 `pnpm add bun@tool:1.3.0`; 明确的运行时拼写是 `node@tool:22` (not `@runtime:`).

<a id="other-package-managers-v12"></a>

## 其他软件包管理器(v12)

pnpm v12 可以安装 **亚兰州npm(Classic/Berry/6),和 Bun 键** 登记所公布的档案根据npm的签名进行核查;Yarn 6和Bun作为核对和封存的平台档案抵达。 JS 软件包管理器运行在管理中 LTS 运行时间,所以没有分开 Node.js  {\fn黑体\fs20\shad2\2aH82\3aH20\4aH33\fscx95\3cH592001\be1}我需要帮助

```bash
pnpm add yarn@4            # records the project's package manager (NOT the npm "yarn" package)
pnpm add -g yarn          # installs the current Yarn line
pnpm add -g node@22       # installs that Node.js release, not a wrapper
pnpm add yarn@npm:yarn@1.22.22   # a package specifier still installs that package
```

- 雅恩记录在 `packageManager` (准确,已解决);其他 PM 输入 `devEngines.packageManager` (范围),仅保留两个字段中的一个.
- 全球安装 PM 服从于项目的标点(添加a) `globalShims` entry). `pnpm add <pm> --filter …` 拒绝 —— 在项目中运行。
- 一个git托管的依赖是用软件包管理器自己要求的repo来构建的,所以一个Yarn repo安装在只使用pnpm的机器上.

<a id="key-points"></a>

## 要点

- `virtualStoreType: global` ⇒ `node_modules` 连接到一个共享的散列地址商店。
- 同一repo(git worktrees, 并行代理)的许多退票最好; 自动失效 CI.
- 小心点 ESM 包导入未申报的解码(NODE_PATH限制;解析钩覆盖 pnpm-spawned 进程).
- 全局安装被隔离到每个软件包; 共享一组的逗号列表; bins live in `$PNPM_HOME/bin`.
- v12: global `node`/`deno`/`bun` 和 shimmed 工具遵循工程的 pin; pnpm 可以安装其他软件包管理器(npm/yarn/bun).

<!--
来源参考：
- https://pnpm.io/global-virtual-store
- https://pnpm.io/git-worktrees
- https://pnpm.io/global-packages
- https://pnpm.io/package-managers
- https://pnpm.io/cli/shim
- https://pnpm.io/settings/node-modules#virtualstoretype
- https://pnpm.io/settings/other#globalshims
- https://pnpm.io/settings/node-modules#virtualstoredir
-->
