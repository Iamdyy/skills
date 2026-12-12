---
name: pnpm-supply-chain-security
description: "通过构建脚本审批（allowBuilds）、最短发布时长、信任策略及阻止非常规子依赖，提高安装安全性"
---

<a id="pnpm-supply-chain-security"></a>

# Pnpm 供应-钱安全

pnpm 默认屏蔽了多个攻击矢量。 安装依赖关系代理必须理解这些, 因为安装会失败或提示它们 。

<a id="build-script-approval-allowbuilds"></a>

## 构建脚本审批（allowBuilds）

默认 pnpm 做 **not** 运行依赖性生命周期脚本( R)`preinstall`/`install`/`postinstall`必须明确批准一揽子方案。 `allowBuilds` 地图在 `pnpm-workspace.yaml`.

```yaml title="pnpm-workspace.yaml"
allowBuilds:
  esbuild: true
  core-js: false
  # version selectors are supported
  nx@21.6.4 || 21.6.5: true
```

- Packages **未列出** 未审查并默认被屏蔽。
- `strictDepBuilds: true` （默认）⇒ 未经审查的构建脚本会让安装以非零状态退出（`ERR_PNPM_IGNORED_BUILDS`). Set `false` 以示警告,
- 在安装期间,未审查的包含构建脚本的软件包将自动添加到 `pnpm-workspace.yaml` 带有占位符 `set this to true or false` 这样你就可以设置 `true`/`false`.
- Git/tarball 道普从未被光名批准:使用精确解析路径( 带有提交) 或 repo URL (`foo@git+https://github.com/org/foo.git: true`,还覆盖从 GitHub/GitLab/Bitbucket).

> `allowBuilds` 替换已删除 `onlyBuiltDependencies`, `neverBuiltDependencies`, `ignoredBuiltDependencies`, `onlyBuiltDependenciesFile`, and `ignoreDepScripts`.

<a id="approving-builds"></a>

### 核准大楼

```bash
pnpm approve-builds            # interactive prompt
pnpm approve-builds --all      # approve all pending (cannot combine with names)
pnpm approve-builds esbuild fsevents !core-js   # ! = deny
pnpm add --allow-build=esbuild my-bundler       # approve while adding
pnpm add -g --allow-build=esbuild esbuild       # global (replaces approve-builds -g)
```

命名一个已核准和被拒绝的软件包失败( Q)`ERR_PNPM_APPROVE_BUILDS_CONTRADICTING_ARGS`。正在立即重建已核准的待决软件包。写入 `allowBuilds` 还从文件中删除被忽略的遗留设置。

<a id="permissions-and-agent-skills-v12110"></a>

### 授权和代理技能(v12.11.0)

`pnpm approve` (= `pnpm permissions approve`; `pnpm permissions ls` (b) 审查每个受扶养人可采取哪些行动: `build` (运行构建脚本)和 `skills` (pnpm连接代理技能 包船,从其 `skills/<name>/SKILL.md`,进入项目的代理技能 dirs。 `permissions` 映射; 软件包 `permissions` 条目排在它的后面 `allowBuilds` 条目。构建决定会写到 `permissions` 只有文件已经拥有,否则 `allowBuilds`.

```yaml title="pnpm-workspace.yaml"
permissions:
  drizzle-kit:
    build: true
    skills: [guide, migrate]   # true = all, false = none, list = exactly these
  some-pkg:
    skills: false
skills:
  dirs: [.claude/skills]       # default: existing .<agent>/skills dirs + the running agent's; [] disables skills
```

- 安装在等待的技能上从未失败; 它会打印“ 代理技能等待批准 ” , 用于直接解禁( 只有安装包含的解禁组) 。 运行 `pnpm install` before `pnpm approve`.
- `pnpm approve drizzle-kit !esbuild` (`!` denies), `--all` 认可一切.
- 链接以技能目录( 回落) 命名 `pnpm-<package>-<skill>`, `/` 范围改为 `+`a 所列) `# pnpm` 区块 `.gitignore` 在每种技能目录中。不通过全局安装连接, `dlx`, or `deploy`.

<a id="escape-hatch-dangerous"></a>

### 逃逸舱门(危险)

```yaml title="pnpm-workspace.yaml"
dangerouslyAllowAllBuilds: true   # runs ALL build scripts now and in the future — avoid
```

明确拒绝的软件包( Q)`false` in `allowBuilds`, `build: false` in `permissions`保持封锁。

<a id="minimum-release-age"></a>

## 最低发布时长

延迟安装新出版的版本,从而避免恶意发布(通常在一个小时之内拉动)。 **all** 道具,包括中转式.

```yaml title="pnpm-workspace.yaml"
minimumReleaseAge: 1440          # minutes; default 1440 (1 day)
minimumReleaseAgeExclude:        # always install newest of these immediately
  - webpack
  - '@myorg/*'
  - nx@21.6.5                    # exempt a specific version
```

- `minimumReleaseAgeStrict` ——当没有线内版本满足年龄时,失败(在设定时默认) `minimumReleaseAge` 自己)对退后.
- `minimumReleaseAgeIgnoreMissingTime` ——略去对省略 `time` 字段( 默认值) `true`(b) 也规范 `trustPolicy` (表格包以警告跳过,而不是 `ERR_PNPM_MISSING_TIME`).
- 不适用于贴有以下标签的配置: `version+integrity`. `minimumReleaseAgeExcludePrune: true` (and `trustPolicyExcludePrune`,v12.4.0) 滴滴 stale 排除安装时的条目.

<a id="trust-policy"></a>

## 信托政策

如果一个软件包的信任级别失败 **decreased** vs早期的发行(例如,由受信任的出版商出版,现在只有来源或无来源).

```yaml title="pnpm-workspace.yaml"
trustPolicy: no-downgrade        # off (default) | no-downgrade
trustPolicyExclude:
  - 'chokidar@4.0.3'
trustPolicyIgnoreAfter: 525600   # ignore the check for pkgs published > N minutes ago
```

检查还覆盖了 pnpm 版本 。 `packageManager`/`devEngines.packageManager`.

<a id="block-exotic-transitive-sources"></a>

## 阻断异国过境来源

```yaml title="pnpm-workspace.yaml"
blockExoticSubdeps: true   # default (on)
```

When `true`, only **direct** 依赖性可能使用异域源(git repos, direct tarball URL);所有过渡性解析必须来自一个信任的来源(registry, 本地路径, 工作空间链接, 或信任的 GitHub repos).

<a id="lockfile-integrity"></a>

## 锁定文件完整性

从v11开始,一个下载的柏油球 其散列不匹配 `pnpm-lock.yaml` 是一个硬错误( E) :`ERR_PNPM_TARBALL_INTEGRITY`——保护已提交的锁文件不受损坏 registry/proxy. `--force` and `pnpm update` do **not** 绕过它。

```bash
pnpm install --update-checksums   # narrow opt-in after verifying the new bytes
```

<a id="pin-packages-to-their-registry"></a>

## 输入其包注册表的平板包

如果从多个注册处安装,请使用 `namedRegistries` 对必须来自特定包的别名。 pnpm 在注册合格锁文件密钥下记录这些内容( P)`<name>@<registryName>:<version>`),所以一个软件包不能默默地被另一个发布同样内容的注册所取代. name/version.

<a id="lockfile-scanners-two-document-lockfile"></a>

## 锁定文件扫描器: 二文档锁定文件

`pnpm-lock.yaml` 可能是一个双文档文件。 SBOM 仅读取第一个文档的生成器报告"没有依赖性"(和没有弱点)而不失败——验证你的工具处理两个文档.

<a id="trusted-storecache"></a>

## 可信存储与缓存

内容可地址存储、 全球虚拟存储和元数据缓存是 pnpm 信任域的一部分。 仅在相互信任之间共享 。 users/jobs ,并使用文件系统权限保护。 `verifyStoreIntegrity` (default `true`)发现意外腐败,但不能使可写字的无信商店安全。

<a id="key-points"></a>

## 要点

- 依赖性构建脚本被屏蔽,直到通过 `allowBuilds` / `pnpm approve-builds`; 未审查的构建默认失败( E)`strictDepBuilds`).
- `minimumReleaseAge` (default 1 day in v11) 延迟新发布; `trustPolicy: no-downgrade` 块信任回归; `blockExoticSubdeps` 限值过渡性 git/tarball 来源。
- Tarball完整性不匹配是致命的; 使用 `--update-checksums` 只有在核实之后。
- 处理 store/cache  作为信任的共享状态。

<!--
来源参考：
- https://pnpm.io/settings/build#allowbuilds
- https://pnpm.io/cli/approve-builds
- https://pnpm.io/settings/dependency-resolution#minimumreleaseage
- https://pnpm.io/settings/dependency-resolution#trustpolicy
- https://pnpm.io/settings/dependency-resolution#blockexoticsubdeps
- https://pnpm.io/supply-chain-security
- https://pnpm.io/agent-skills
- https://pnpm.io/cli/permissions
- https://pnpm.io/settings/build#permissions
-->
