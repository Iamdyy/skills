---
name: pnpm-release-management
description: "原生工作空间的版本和发布,并带有 pnpm 变化, pnpm 版本 -r, 车道,史诗和固定组"
---

<a id="release-management-v11130"></a>

# 发布管理(v11.13.0+).

pnpm 版本并释放一个没有单独发布工具的工作空间。

1. 在你们工作的时候 `pnpm change` records **更改意图** ——标记下的文件在 `.changeset/` (changersets格式) 命名受影响的软件包, 凸起类型, 以及一个 changerlog 汇总。 提交更改 。
2. 释放时,赤裸裸 `pnpm version -r` 消耗待决意图:计算版本、向受抚养人传播、撰写更改日志、记录其消耗在已提交的分类账中。

现有 `.changeset/` 继续工作; 您仍然可以使用更改器 CLI 换句话说。

<a id="recording-a-change"></a>

## 记录更改

```sh
pnpm change                                              # interactive prompt
pnpm change --bump patch --summary "Fix crash" @ex/core  # non-interactive (scripts)
pnpm change status                                       # pending intents + release plan
```

Writes e.g. `.changeset/calm-cats-resolve.md`:

```markdown
---
"@example/core": minor
---
Added a `--watch` flag to the build command.
```

`--bump` accepts `none|patch|minor|major` (`none` = 明示“ 不发布 ” 。 当两个项目共享一个名称时, 引用 1 by `./`-prefixed directory (`"./packages/cli": minor`).

<a id="releasing"></a>

## 发布

```sh
pnpm version -r              # consume intents, bump, changelog, ledger
pnpm version -r --dry-run    # preview
pnpm version -r --filter …   # narrow (selection expands to settle deps/fixed groups)
```

没有GIT commit/tag 被创建(许多软件包,许多版本) —— 提交,然后 `pnpm publish -r`。工作树必须是干净的,除非 `--dry-run`/`--no-git-checks`。每件包裹都通过一个 `workspace:` 选项包的首次发布会逐字发布表单版本(v11.16.0+); 私人软件包跳过注册检查并总是使用提交 `CHANGELOG.md` (`repository` 。 弹跳运行 `preversion`/`version`/`postversion` 脚本( 由 `--dry-run`/`ignoreScripts`); `gitTagVersion: false` and `tagVersionPrefix` 可设置在 `pnpm-workspace.yaml`. `pnpm version -r` 工作空间外的失败 `ERR_PNPM_WORKSPACE_ONLY`.

<a id="configuration-versioning-in-pnpm-workspaceyaml"></a>

## Configuration (`versioning` 输入 pnpm-workspace.yaml)

```yaml title="pnpm-workspace.yaml"
versioning:
  fixed:
    - ['@example/cli', '@example/napi']   # always release at one shared version
  ignore:
    - '@example/internal'                 # excluded from versioning + propagation
  maxBump: minor                          # cap the bump this checkout may apply
  lanes:
    '@example/cli': alpha                 # parallel release track
  epics:
    - lead: '@example/app'
      packages: ['./packages/**', '!./packages/private-*']
  changelog:
    storage: repository                   # commit CHANGELOG.md (default: registry)
```

- **固定组别** 以最高的当前版本一起释放, 由最大需要的凸起撞出; 必须一起移动车道并全坐 in/out  一个史诗。
- **changelog. storage : (中文(简体) ).** `registry` (默认)在发布时将每个区块编成归档包,没有提交 `CHANGELOG.md`; `repository` 提交每包一个。

<a id="lanes"></a>

## 发布通道

车道是平行的放行轨道。车道上的包 `alpha` releases `X.Y.Z-alpha.N` 同一航线的预释放物 船上所有东西的稳定性版本 `main`.

```sh
pnpm lane alpha --filter @example/cli   # move onto alpha (--filter required)
pnpm lane main --filter @example/cli    # graduate to stable on next version -r
pnpm lane                               # show membership
```

`N` 从 0 计数, 当稳定目标改变时重新开始。 已经在另一车道上的软件包不能直接移动(`ERR_PNPM_VERSIONING_ALREADY_ON_LANE`过曰: `main` 首先,一个空的 `--filter` 匹配失败 `ERR_PNPM_VERSIONING_NO_PACKAGES`。巷号名称 : alphanumerics/hyphens(a) 并非纯粹的数值; `main` 预留。

<a id="epics"></a>

## 大型发布集合

一个史诗将成员包与一个领队联系起来,限制每个成员的主力与一个乐队:而主力则在主力上. `M`,成员居住在 `M*100`…`M*100+99` （接下来是 `11.x` ___________________________________ `1100`–`1199`)在领先垫期之前,超过上限的凸起被否决;当领先垫期击中新的少校时,成员在同一计划中重新打到乐队底座.

<a id="validation--the-ledger"></a>

## 校验分类账( T)

```sh
pnpm change check   # (v12.4.0) validate pending intents (plans the release; fails on e.g. an intent naming a package outside the workspace) + committed versions against epic bands and fixed groups — run on every PR
```

`pnpm version -r` 记录的意向 `.changeset/ledger.yaml` 每个项目都会跟踪消费情况——只有在项目名称公布后,才会删除意图文件。 cherry-picks/merge-backs  在安全释放的树枝之间

<a id="release-notes-on-pnpr"></a>

## pnpr 上发布注释

已申报的登记册 `serverType: pnpr`, `registry` 存储会作为版本的发布注释发送每个部分,而不是将其包装在归档包中。指定一个包的意向会转到它的注释中;指定几个包的意向会一次输入发布注释中(名称) `v<version>` 在史诗主角或固定组之后。 `pnpm publish -r --batch` 在一个请求中发送整个释放; `pnpm version -r --release-notes <file>` 增加一个手写摘要,在所编说明之上; `pnpm publish --publication-name` 命名释放。

<!--
来源参考：
- https://pnpm.io/versioning
- https://pnpm.io/cli/change
- https://pnpm.io/cli/lane
- https://pnpm.io/cli/version
- https://pnpm.io/settings/versioning
-->
