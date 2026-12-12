---
name: pnpm-task-orchestration
description: "宣布跨项目任务图表( Q)tasks/dependsOn),货币组、优先级和缓存运行 CI 管道"
---

<a id="workspace-task-orchestration"></a>

# 工作空间任务组合

`pnpm -r run <script>` 列表工作空间任务的图表。任务就是 `<project>#<script>`一旦它依靠成功完成的每一项任务, 以及根据它完成的准备中的任务, `--workspace-concurrency`。独立任务运行顺序无法预测。

<a id="declaring-task-dependencies"></a>

## 宣告任务依赖性

配置在 `tasks` in `pnpm-workspace.yaml`:

```yaml title="pnpm-workspace.yaml"
tasks:
  build:
    dependsOn:
      - ^build        # build in each workspace dependency
  test:
    dependsOn:
      - build         # build in the same project
```

- `build` → the `build` 任务在同一项目中。
- `^build` → the `build` 任务。
- 任务 **否** `tasks` 条目默认依赖其工作空间解码器中的相同任务( 未配置) `build` 表现为 `dependsOn: ['^build']`),保留deps-fore-deps命令.
- 一旦任务有条目,则省略 `dependsOn` means `dependsOn: []`。如果设置另一个字段(例如: `concurrency`),并且仍然需要地形顺序,声明 `dependsOn: ['^build']` explicitly.
- 任务缓存在 `--filter`/`includeWorkspaceRoot` 选择 。 缺少命名脚本的工程是通道( 已报告跳过, 不断断链) 。

<a id="per-task-concurrency"></a>

## 每个任务货币

```yaml title="pnpm-workspace.yaml"
tasks:
  build:
    concurrency: 2          # max 2 instances of build across projects
    dependsOn: ['^build']
```

与 `--workspace-concurrency`;等待其槽的任务不会占用工作空间槽.

<a id="concurrency-groups-v1250"></a>

## 货币组(v12.5.0)

使用相同的 pnpm 程序共享的全机限制 `stateDir` (including `pnpm pipeline`):

```yaml title="pnpm-workspace.yaml"
tasks:
  test:rust:
    concurrencyGroup: cargo
    dependsOn: []
concurrencyGroups:
  cargo: 2                  # at most 2 cargo tasks at once, across processes
```

- A nested `pnpm run` 在同一组中重新使用其父槽。 exit/crash.
- A missing/zero 组限制不限制。更改 `stateDir` 创建一个单独的槽池。

<a id="task-priority-v1260"></a>

### 任务优先事项(v12.6.0)

`priority` (整数,默认值) `0`命令等待可用的空档任务——高点先跑,因到达而断链:

```yaml title="pnpm-workspace.yaml"
tasks:
  build:critical: { concurrencyGroup: build, priority: 10 }
  build:cleanup:  { concurrencyGroup: build, priority: -1 }
```

<a id="inspecting-groups-v1260"></a>

### 检查组(v12.6.0)

```sh
pnpm tasks status [groups...]   # running + waiting tasks per group
pnpm pm tasks status            # force built-in if a "tasks" script shadows it
```

需要一个子命令。 等待任务仅在非零时显示其优先级 。

```sh
```

<a id="inspecting-the-graph"></a>

## 检查图表

```sh
pnpm -r run --dry-run build         # stable topological ordering, no scripts run
pnpm -r run --dry-run --json test   # nodes + edges as JSON
```

<a id="recursive-run-options"></a>

## 递归运行选项

- `--resume-from <pkg>` ——在软件包的任务中恢复,跳过先前记录的同一引用中的任务.
- `--reverse` ——反转每个边缘(依赖者先跑).
- `--no-bail` ——在失败后继续独立运行准备中的任务;根据失败的任务被跳过(默认) `--bail` 停止发送和杀死运行中的任务 : SIGTERM,则 SIGKILL  在 Unix 上2s 之后。仅通过 run/exec/test/start/stop/rebuild/install-test.
- `--workspace-concurrency` 默认为分钟( 4, 可用) CPU 核心),尊重容器 CPU 配额; `<= 0` 指核减腹值(分数1).
- `--report-summary` statuses: `passed|queued|running|skipped|failure` (失败者携带) `prefix`/`message`); 未请求的任务已按键 `<dir>#<task>`.
- 当每次只能运行一个脚本时, 输出会被继承; 否则会管道化。 使用 `--stream` 用于直接前缀输出或 `--aggregate-output`.

<a id="cycles"></a>

## 循环依赖

在任何脚本之前的周期失败 `ERR_PNPM_TASK_CYCLE`. Set `ignoreWorkspaceCycles: true` 仅针对故意循环(pnpm警告和在成员中降序).

<a id="commands-that-ignore-tasks"></a>

## 忽略的图标 `tasks`

`--no-sort` and `--parallel` (implies `--no-sort`) ignore `tasks` 声明。递归 `exec` 没有脚本名称, 所以它不会加入 `dependsOn`,但仍然使用了解依赖性的时间表和 `--resume-from`.

<a id="pnpm-pipeline-v1240-experimental"></a>

## pnpm输油管(v12.4.0,实验性)

运行一组以方式命名的任务 CI 任务将: 冻结安装,然后是受影响的项目任务图,并恢复缓存结果。

```yaml title="pnpm-workspace.yaml"
tasks:
  build: { dependsOn: ['^build'], outputs: ['dist/**'], inputs: ['src/**'], env: ['NODE_ENV'] }
  test:  { dependsOn: ['build'], outputs: [] }
  lint:  { outputs: [] }
pipelines:
  default: [build, test, lint]
  release: [build]
```

```sh
pnpm pipeline           # runs the "default" pipeline
pnpm pipeline release
pnpm pipeline --dry-run --json
pnpm pipeline --full    # every project, not just affected-since-base
pnpm pipeline --base <ref>   # affected diff base (default origin/main, or pipelineBase)
pnpm pipeline --no-cache
```

- **Caching:** 任务只有在宣告时才可缓存 `outputs` (`outputs: []` = "不产生文件" 制作一个 linter/test  可缓存). `inputs` 缩小缓存密钥( E)`+glob` 添加默认值); `env` (a) 各种名称; `cache: false` 选择退出。 密钥还涵盖脚本文本、 依赖任务密钥、 锁文件以及运行时间。 命中会恢复文件并重放日志 。
- 平面递归 `pnpm run` **never** 从管道缓存中恢复; `outputs`/`inputs`/`env`/`cache`/`cargoTargetDir` 改为: `pnpm pipeline` only.
- **远程缓存 :** a `remoteCache` 通过Turborepo设定股票签名结果API 服务器(例如Vercel远程缓存)或 pnpr. 机器只恢复其签名的结果 `trustedKeys`; CI 出版单位 `PNPM_REMOTE_CACHE_URL/_TEAM/_TRUSTED_KEYS/_PRIVATE_KEY/_KEY_ID/_BUILDER_ID/_PUBLISH=true`。发布的结果包括输出文件和终端日志。一个缺失、不信任或无法获取的缓存只是缺失。
- 接受每个 `pnpm install` 选项(用于其被冻结的安装)。错误: `ERR_PNPM_NO_PIPELINES`, `ERR_PNPM_UNKNOWN_PIPELINE`, `ERR_PNPM_PIPELINE_FAIL`. `--report`/`--report-to <url>` 提交运行数据; `--repo` with `--watch`/`--once`/`--interval` 看一个回转。
- **货物构造状态 :** `cargoTargetDir: target` 将任务中的货运目标目录保存在之间 runs/worktrees  通过不可改变的快照。

<a id="other-dependency-aware-commands"></a>

## 其他有依赖意识的命令

工作空间安装、重建、包装、发布、舞台和生命周期工作一旦完成即启动项目的工作——按照软件包图(不) `tasks`),不再等待无关的地形组.

<!--
来源参考：
- https://pnpm.io/workspace-task-orchestration
- https://pnpm.io/cli/tasks
- https://pnpm.io/cli/pipeline
-->
