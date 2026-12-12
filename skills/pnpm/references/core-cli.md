---
name: pnpm-cli-commands
description: "用于软件包管理、运行脚本、工作空间、出版和运行时间的基本 pnpm 命令"
---

<a id="pnpm-cli-commands"></a>

# pnpm CLI 图标

pnpm 提供了一个综合 CLI命令类似 npm/yarn  但有着独特的特征。

> **pnpm v12 是一个 Rust 重写** v11, 稳定, 保存 v11 的命令、 旗帜、 设置和锁文件格式。 少数行为不同( 参见最佳做法- 迁移 ) 。
<a id="installation-commands"></a>

## 安装命令

```bash
pnpm install            # install all deps (alias: pnpm i)
pnpm add <pkg>          # production dependency
pnpm add -D <pkg>       # devDependency       (also -d)
pnpm add -O <pkg>       # optionalDependency  (also -o)
pnpm add -E <pkg>       # exact version       (also -e)
pnpm add <pkg>@<version>
pnpm add <alias>@npm:<pkg>[@<version>]   # install under another local name
pnpm remove <pkg>       # aliases: rm, uninstall, un
pnpm update             # alias: up
pnpm update --latest    # ignore semver ranges (-L)
pnpm update -i          # interactive
pnpm update --depth 0   # direct deps only
```

<a id="clean--reproducible-installs"></a>

### 清洁/可复制安装

```bash
pnpm install --frozen-lockfile   # fail if lockfile would change (auto in CI)
pnpm ci                          # clean install = pnpm clean + install --frozen-lockfile
pnpm clean                       # remove node_modules in all workspace projects (alias: purge)
pnpm clean --lockfile            # also delete pnpm-lock.yaml
pnpm install --no-frozen-lockfile  # allow lockfile updates (e.g. in CI)
pnpm install --lockfile-only     # update lockfile without node_modules (also on add)
pnpm install --allow-build=esbuild --allow-build='!core-js'  # (v12.7+) allow/deny build scripts, recorded in allowBuilds
```

> 从v11开始,与锁文件的完整性不匹配是一个硬错误(`ERR_PNPM_TARBALL_INTEGRITY`). Use `pnpm install --update-checksums` 仅在验证新字节后。自 v12.7 起, `--force` 不再安装可选的 os/cpu/libc 匹配主机( R)`forceIgnoresPlatform: true` 还原它。 CI, pnpm 也失败于一个更新的 pnpm 主撰写的锁文件.

<a id="script-commands"></a>

## 脚本命令

```bash
pnpm run <script>        # or just: pnpm <script>
pnpm run build -- --watch
pnpm run --if-present build
pnpm set-script test "vitest run"   # add/update a scripts entry (alias: ss)
pnpm exec <cmd>          # run a local binary, e.g. pnpm exec eslint .
pnpm exec -r <cmd>       # in every workspace project (pnpm options may precede the command name)
pnpm run "/^watch:/"     # regex selector: run all matching scripts
pnpm run -s <script>     # -s = --sequential for run (and `pnpm -s <script>`), unlike elsewhere
```

- **隐藏脚本 :** 名称开始于 `.` (e.g. `.helper`)不能直接运行,只能从其他脚本调用.
- **内建对脚本冲突 :** `clean`, `setup`, `deploy`, `rebuild`, `tasks` 更喜欢同名 `package.json` 脚本。强制内置 `pnpm pm <name>` (e.g. `pnpm pm clean`).

<a id="dlx--pnx--run-without-installing"></a>

### dlx / pnx – 不安装就运行

```bash
pnx create-vite my-app          # pnx == pnpm dlx == pnpx
pnpm dlx degit user/repo dest
pnx shx@catalog:                # catalog: protocol supported
pnx --package=@scope/tool tool --help
```

> `dlx`/`pnx` 尊重供应链设置(`minimumReleaseAge`, `trustPolicy`) 并默认使用全局虚拟存储。在一个交互式终端中,它们会提示批准依赖方跳过构建脚本(或使用) `--allow-build`).

<a id="run-another-package-manager--runtime-with-pnx-v12"></a>

### 用 pnx( v12) 运行另一个软件包管理器 / 运行时间

命名软件包管理器( N)`pnpm`, `npm`, `yarn`, `bun`)或运行时间(`node`, `deno`, `bun`提供真实的事物,而不是该名称的npm包:

```bash
pnx yarn@4 install
pnx npm@11 ci
pnx node@22 --version
pnx --cpu arm64,x64 --os linux some-cli   # pick platform-tagged optional deps (also --libc)
pnx yarn@npm:yarn@1.22.22       # a specifier that locates a package installs it unchanged
```

<a id="workspace-commands"></a>

## 工作空间命令

```bash
pnpm -r run <script>              # run in all packages (alias: --recursive)
pnpm --filter <pattern> run <script>
pnpm --filter "./packages/**" run build
pnpm --filter "@myorg/*" run lint
pnpm -r --parallel run dev
```

<a id="filter-patterns"></a>

### 过滤模式

```bash
pnpm --filter <pkg-name> <cmd>      # by name (-F shorthand)
pnpm --filter "./packages/core" test
pnpm --filter "...@scope/app" build   # package + its dependencies
pnpm --filter "@scope/core..." test   # package + its dependents
pnpm --filter "...[origin/main]" build  # changed since merge base with ref (v12.7+)
pnpm --filter "!./packages/**" --filter @scope/core build  # filters apply in order (v12.7+)
```

<a id="patches"></a>

## 补丁

```bash
pnpm patch <pkg>@<version>     # opens an editable copy, prints a path
pnpm patch-commit <path>       # writes patches/*.patch and records it
pnpm patch-remove <pkg>@<version>
```

<a id="linking-local-packages"></a>

## 连接本地软件包

```bash
pnpm link <dir>...       # link paths into node_modules (path only!); also writes a link: dep and a root `overrides` entry
pnpm add -g .            # register the current package's bins globally
```

> 闯进v11: `pnpm link` accepts **仅限 relative/absolute 路径** (没有全局存储分辨率,没有) `--global`,没有赤色 `pnpm link`). Use `pnpm add -g .` 暴露整个系统的垃圾桶。 `pnpm unlink` 取消覆盖 。

<a id="global-packages-v11-isolated-installs"></a>

## 全局软件包( v11 孤立安装)

```bash
pnpm add -g typescript prettier   # each gets its own isolated install dir
pnpm add -g eslint,prettier       # comma = ONE shared install group
pnpm add -g --allow-build=esbuild esbuild
pnpm remove -g <pkg>
pnpm list -g
pnpm bin -g                       # show global bin dir ($PNPM_HOME/bin)
```

> `pnpm install -g` 不支持( 无参数) 。 升级运行后 。 `pnpm setup` so `$PNPM_HOME/bin` 开始 PATH.

<a id="project-aware-command-shims-v12"></a>

## 工程意识命令 shims( v12)

Global `node`/`deno`/`bun` (和shimmed 工具) 运行当前工程针的版本。 为没有全局安装的工具创建shims :

```bash
pnpm shim add yarn      # `yarn` runs whatever version the current project pins
pnpm shim ls
pnpm shim rm yarn
```

> Shims从来不是作为副作用写成的 `pnpm setup`/安装(一个闪烁的阴影) PATH) 受统治. `globalShims` 设置。请参见特性-全球虚拟商店。

<a id="runtimes-nodedenobun"></a>

## 运行时（Node、Deno、Bun）

```bash
pnpm runtime set node 22 -g       # install & expose node (alias: rt)
pnpm runtime set node lts -g
pnpm runtime set deno 2 -g
pnpm runtime set node 22            # no -g: add to project devEngines.runtime (-P: engines.runtime)
pnpm install --no-runtime         # skip installing devEngines.runtime entries
```

节点运行时间不捆绑 `npm`/`npx`/`corepack`; 安装 npm 与 `pnpm add -g npm`.

<a id="rust-toolchain-v1211"></a>

### Rust工具链(v12.11+)

```bash
pnpm add rust@1.95                # pin in rust-toolchain.toml (channel: version, stable, beta, nightly, nightly-YYYY-MM-DD)
pnpm add -g rust@stable           # global toolchain; bare cargo/rustc use project-pinned one
pnx --package=rust@nightly-2026-01-01 cargo build   # one-off release (v12.11.1)
```

参见特征-多生态系统.

<a id="store-management"></a>

## 库存管理

```bash
pnpm store path        # store location (prints removed size after prune)
pnpm store prune       # GC unreferenced packages (+ global virtual store links)
pnpm store status
```

<a id="inspection--registry"></a>

## 检查/登记

```bash
pnpm list                 # alias: ls
pnpm why <pkg>            # reverse-dependency tree (dedupes subtrees)
pnpm why --find-by=<finder>   # custom finder from .pnpmfile.mjs
pnpm outdated
pnpm audit
pnpm peers check          # report unmet/missing peers from the lockfile
pnpm view <pkg> [field]   # registry metadata (aliases: info, show)
pnpm whoami
pnpm rebuild
pnpm import               # create pnpm-lock.yaml from npm/yarn lockfile
pnpm dedupe
```

<a id="publishing"></a>

## 发布

```bash
pnpm pack
pnpm publish -r --no-git-checks
pnpm version patch|minor|major|2.0.0    # bump version, commit + tag
pnpm version prerelease --preid beta
pnpm version patch --dry-run            # preview (also works with -r)
pnpm deprecate <pkg>@<range> "message"
pnpm dist-tag add <pkg>@<version> <tag>
pnpm unpublish <pkg>@<version>          # discouraged; prefer deprecate
pnpm sbom --sbom-format cyclonedx       # SBOM: cyclonedx (1.7) | spdx (2.3); needs lockfile, manifest optional
pnpm stage publish ...                  # staged publishing (defer 2FA)
pnpm token list|create|revoke <id>      # registry auth tokens (v12.13+; create: --read-only, --cidr)
pnpm profile get|set|enable-2fa|disable-2fa   # registry profile (set password prompts; never pass on CLI)
```

<a id="release-management-native-v1113"></a>

## 排放管理(本土,v11.13+)

```bash
pnpm change                    # record a change intent in .changeset/
pnpm change status             # pending intents + release plan
pnpm change check              # validate committed versions vs epics/fixed groups (CI)
pnpm version -r [--dry-run]    # consume intents: bump, changelog, ledger (no git tag)
pnpm lane <name> --filter <p>  # move package(s) onto a release lane
```

请参看全工作流程的特性版本。

<a id="task-orchestration--pipelines"></a>

## 任务管弦和管道

```bash
pnpm -r run <script>           # runs the tasks graph (see features-task-orchestration)
pnpm -r run --dry-run build    # inspect the graph
pnpm tasks status              # running/waiting tasks per concurrency group (v12.6)
pnpm pipeline [name]           # cached CI-style run (v12.4, experimental; `remoteCache` shares results)
```

<a id="cache-registry-metadata"></a>

## 快取( 登记元数据)

```bash
pnpm cache path
pnpm cache prune
pnpm cache view <pkg>
```

<a id="maintenance--version-management"></a>

## 维护与版本管理

```bash
pnpm self-update [<version>]   # updates the packageManager pin, or installs globally
pnpm with current install      # run a specific pnpm version for one command
pnpm with 11.0.0 install
pnpm approve-builds [--all]    # review dependency build scripts (writes allowBuilds)
pnpm approve [--all] [pkg] [!pkg]  # = pnpm permissions approve (v12.11+): build scripts AND agent skills
pnpm permissions [list]        # granted/denied permissions + packages awaiting approval
```

<a id="useful-flags"></a>

## 有用的旗帜

```bash
pnpm install --ignore-scripts
pnpm install --prefer-offline
pnpm install --prod            # -P, omit devDependencies
pnpm install --no-optional
pnpm install --strict-peer-dependencies
```

<a id="key-points"></a>

## 要点

- `pnpm ci` = 清洁+冷冻装置; CI 自动可操作性冷冻锁文件。
- `dlx`/`pnpx` 的别名是: `pnx`;全局安装现在每个软件包被隔离(comma-list to share).
- `pnpm link` 只选择路径; 使用 `pnpm add -g .` 用于全球垃圾桶。
- Manage Node/Deno/Bun 与 `pnpm runtime set`; 安装时跳过它们 `--no-runtime`.
- Publishing/registry commands: `version`, `view`, `whoami`, `deprecate`, `dist-tag`, `unpublish`, `sbom`, `stage`.
- v12 增加了本地释放(`change`, `version -r`, `lane`),任务检查(`tasks status`), `pipeline`, `shim`, and `cache` commands; `pnx` 可以运行其他软件包 managers/runtimes. v 12.11+ 添加 `pnpm permissions`/`approve` (还有代理技能), `rust` 工具链支持; v12.13+ 添加 `pnpm token`.

<!--
来源参考：
- https://pnpm.io/cli/install
- https://pnpm.io/cli/add
- https://pnpm.io/cli/run
- https://pnpm.io/filtering
- https://pnpm.io/cli/link
- https://pnpm.io/global-packages
- https://pnpm.io/cli/runtime
- https://pnpm.io/cli/version
- https://pnpm.io/cli/with
- https://pnpm.io/cli/sbom
- https://pnpm.io/cli/change
- https://pnpm.io/cli/lane
- https://pnpm.io/cli/tasks
- https://pnpm.io/cli/pipeline
- https://pnpm.io/cli/shim
- https://pnpm.io/cli/pnx
- https://pnpm.io/cli/permissions
- https://pnpm.io/cli/profile
- https://pnpm.io/cli/token
- https://pnpm.io/cli/exec
-->
