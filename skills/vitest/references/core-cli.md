---
name: vitest-cli
description: "命令行界面命令和选项"
---

<a id="command-line-interface"></a>

# 命令行接口

<a id="commands"></a>

## 命令

### `vitest`

以监视模式( dev) 或运行模式( 运行模式) 启动虚拟模式( T)CI):

```bash
vitest                    # Watch mode in dev, run mode in CI
vitest foobar             # Run tests containing "foobar" in path
vitest basic/foo.test.ts:10  # Run specific test by file and line number
```

### `vitest run`

运行一次没有监视模式的测试 :

```bash
vitest run
vitest run --coverage
```

### `vitest watch`

明确开始监视模式 :

```bash
vitest watch
```

### `vitest related`

运行导入特定文件的测试( 用 lint- staged 使用):

```bash
vitest related src/index.ts src/utils.ts --run
```

### `vitest bench`

只运行基准测试 :

```bash
vitest bench
```

### `vitest list`

不运行而列出所有匹配测试 :

```bash
vitest list                    # List test names
vitest list --json             # Output as JSON
vitest list --filesOnly        # List only test files
```

> v5: `list` 剖析测试文件 **statically** 而不是运行它们。 `--no-static-parse` 运行它们; 调制 `--static-parse-concurrency`.

### `vitest doctor` (v5)

在替代配置下运行套件并建议更快的选项(例如不同的选项) `pool`, `isolate: false`, `fsModuleCache`, lower `maxWorkers`。需要通过基线;需要若干次正常运行:

```bash
vitest doctor
```

### `vitest init`

初始化项目设置 :

```bash
vitest init browser            # Set up browser testing
```

### `vitest --list-tags`

在配置中定义的不运行测试的列表标签 :

```bash
vitest --list-tags             # Human-readable list
vitest --list-tags=json        # JSON output
```

<a id="common-options"></a>

## 常见选项

```bash
# Configuration
--config <path>           # Path to config file
--project, -p <name>      # Run specific project (v5 adds the -p shorthand)

# Filtering
--testNamePattern, -t     # Run tests matching pattern
--tagsFilter <expr>       # Run tests by tag expression, e.g. "db && !flaky"
--changed                 # Run tests for changed files
--changed HEAD~1          # Tests for last commit changes
--since-last-run         # (5.1, experimental) Tests whose loaded files changed since their last run
--last-failed             # (5.1) Only tests that failed in the last run (from results cache)
--dir <path>              # Limit test discovery to a directory

# Reporters
--reporter <name>         # default, verbose, tree, dot, json, html, junit, minimal, blob
--reporter=json --outputFile=report.json

# Coverage
--coverage                # Enable coverage
--coverage.provider v8    # Use v8 provider
--coverage.reporter text,html

# Execution
--shard <index>/<count>   # Split tests across machines
--bail <n>                # Stop after n failures
--retry <n>               # Retry failed tests n times
--repeats <n>             # v5: repeat every test n times (hunt flaky tests)
--shuffle                 # Randomize test order
--no-file-parallelism     # Run test files one at a time

# Watch mode
--no-watch                # Disable watch mode
--standalone              # Start without running (v4: runs matched files if a filter is passed)

# Environment
--environment <env>       # jsdom, happy-dom, node
--globals                 # Enable global APIs

# Debugging
--inspect                 # Enable Node inspector
--inspect-brk             # Break on start

# Output
--silent                  # Suppress console output
--no-color                # Disable colors
```

<a id="packagejson-scripts"></a>

## package.json 脚本

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:ui": "vitest --ui",
    "coverage": "vitest run --coverage"
  }
}
```

<a id="sharding-for-ci"></a>

## 硬化为 CI

将测试分成多个机器。 blob 记者写给 `.vitest/blob/` 默认 :

```bash
# Machine 1
vitest run --shard=1/3 --reporter=blob --outputFile=reports/blob-1.json

# Machine 2
vitest run --shard=2/3 --reporter=blob --outputFile=reports/blob-2.json

# Merge all blobs into a final report
vitest --merge-reports=reports --reporter=junit --reporter=default
```

<a id="watch-mode-keyboard-shortcuts"></a>

## 监视模式键盘快捷键

在监视模式下,按 :
- `a` - 进行所有测试
- `f` - 只运行失败的测试
- `u` - 更新快照
- `p` - 通过文件名模式过滤
- `t` - 通过测试名称模式过滤
- `q` - Quit

<a id="key-points"></a>

## 要点

- 监视模式在 dev 中默认,运行模式在其中 CI (当 `process.env.CI` 已设定)
- Use `--run` 确保单行运行的旗帜(对阶段很重要)
- Both camelCase (`--testTimeout`)和kebab案(A/C.5/49/`--test-timeout`) work
- 布尔选项可用 `--no-` prefix
- 通过标签过滤测试 `--tagsFilter` (必须用配置来宣布)——见: [特性测试标签( T)](features-test-tags.md)
- `--merge-reports` and `--reporter=blob` 不在监视模式下工作( N)`--merge-reports` 现在处理非硬化的多环境运行)
- v5: use `-p` 以简称表示 `--project`; `vitest doctor` 显示更快的配置

<!-- 
来源参考：
- https://vitest.dev/guide/cli.html
-->
