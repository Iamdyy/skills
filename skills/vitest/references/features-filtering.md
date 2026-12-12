---
name: test-filtering
description: "按名称、文件模式和标签过滤测试"
---

<a id="test-filtering"></a>

# 测试过滤

<a id="cli-filtering"></a>

## CLI 筛选

<a id="by-file-path"></a>

### 按文件路径

```bash
# Run files containing "user"
vitest user

# Multiple patterns
vitest user auth

# Specific file
vitest src/user.test.ts

# By line number
vitest src/user.test.ts:25
```

<a id="by-test-name"></a>

### 通过测试名称

```bash
# Tests matching pattern
vitest -t "login"
vitest --testNamePattern "should.*work"

# Regex patterns
vitest -t "/user|auth/"
```

<a id="changed-files"></a>

## 已更改文件

```bash
# Uncommitted changes
vitest --changed

# Since specific commit
vitest --changed HEAD~1
vitest --changed abc123

# Since branch
vitest --changed origin/main
```

<a id="since-last-run--last-failed-51"></a>

## 自上次运行/ 最后一次失败( 5. 1)

```bash
# Tests whose loaded files have a newer mtime than the test's last run (no Git needed)
vitest run --since-last-run

# Only tests that failed last time (read from the results cache; needs `cache` enabled)
vitest run --last-failed
vitest run --last-failed -t login   # combinable with other filters
```

`--since-last-run` enables `changed`, `experimental.recordDependencies` 页:1 `mtime` VCS provider (`experimental.vcsProvider: 'mtime'`); 第一次运行会运行所有文件,并记录装入的文件(进口、模拟、设置文件、快照) `dependencies.json` in `cacheDir`。它无法看到从未加载过的文件测试(新) `.env`/`__mocks__` 文件)或过去设定的 mtime 由 checkouts/archives。适合代理商:运行 `vitest run --since-last-run` 在每次编辑和整本之后, `vitest run` 在完成前使用。 `--changed <ref>` 当基准必须共享时(PR 数字 `origin/main`, CI).

<a id="related-files"></a>

## 相关文件

运行导入特定文件的测试 :

```bash
vitest related src/utils.ts src/api.ts --run
```

与 Lint- staged 相连接的有用 :

```js
// .lintstagedrc.js
export default {
  '*.{ts,tsx}': 'vitest related --run',
}
```

<a id="focus-tests-only"></a>

## 焦点测试( 只有)

```ts
test.only('only this runs', () => {})

describe.only('only this suite', () => {
  test('runs', () => {})
})
```

In CI, `.only` 扔出错误, 除非已配置 :

```ts
defineConfig({
  test: {
    allowOnly: true, // Allow .only in CI
  },
})
```

<a id="skip-tests"></a>

## 跳过测试

```ts
test.skip('skipped', () => {})

// Conditional
test.skipIf(process.env.CI)('not in CI', () => {})
test.runIf(!process.env.CI)('local only', () => {})

// Dynamic skip
test('dynamic', ({ skip }) => {
  skip(someCondition, 'reason')
})
```

<a id="tags"></a>

## 标签

标记必须在配置中声明,然后应用到 tests/suites 并使用标签表达式过滤 :

```ts
// vitest.config.ts
defineConfig({
  test: {
    tags: [{ name: 'db' }, { name: 'slow' }, { name: 'flaky' }],
  },
})

// test file
test('database test', { tags: ['db'] }, () => {})
```

```bash
vitest --tagsFilter "db && !flaky"
vitest --tagsFilter "unit || e2e"
vitest --list-tags            # show defined tags
```

完整语法、优先级和每个选项:见 [特性测试标签( T)](features-test-tags.md).

<a id="includeexclude-patterns"></a>

## 包含与排除模式

```ts
defineConfig({
  test: {
    // Test file patterns
    include: ['**/*.{test,spec}.{ts,tsx}'],
    
    // Exclude patterns
    exclude: [
      '**/node_modules/**',
      '**/e2e/**',
      '**/*.skip.test.ts',
    ],
    
    // Include source for in-source testing
    includeSource: ['src/**/*.ts'],

    // Scope discovery to a directory (faster than broad excludes)
    dir: './src',
  },
})
```

> v4 简化默认 `exclude` 仅改为 `node_modules`/`.git`. Prefer `test.dir` 以限制发现测试的地方; 扩展 `configDefaults.exclude` 以恢复旧的排斥。

<a id="watch-mode-filtering"></a>

## 监视模式过滤

在监视模式下,按 :
- `p` - 通过文件名模式过滤
- `t` - 通过测试名称模式过滤
- `a` - 进行所有测试
- `f` - 只运行失败的测试

<a id="projects-filtering"></a>

## 项目过滤

运行特定项目 :

```bash
vitest --project unit
vitest --project integration --project e2e
```

<a id="environment-based-filtering"></a>

## 基于环境的过滤

```ts
const isDev = process.env.NODE_ENV === 'development'
const isCI = process.env.CI

describe.skipIf(isCI)('local only tests', () => {})
describe.runIf(isDev)('dev tests', () => {})
```

<a id="combining-filters"></a>

## 组合过滤器

```bash
# File pattern + test name + changed
vitest user -t "login" --changed

# Related files + run mode
vitest related src/auth.ts --run
```

<a id="list-tests-without-running"></a>

## 列出不运行的测试

```bash
vitest list                 # Show all test names
vitest list -t "user"       # Filter by name
vitest list --filesOnly     # Show only file paths
vitest list --json          # JSON output
```

<a id="key-points"></a>

## 要点

- Use `-t` 用于测试名称模式过滤
- `--changed` 只运行受变化影响的测试
- `--related` 运行导入特定文件的测试
- `--since-last-run` (5.1, experimental) / `--last-failed` (5.1) 由上一个运行状态选择
- 标记提供语义测试分组
- Use `.only` 调试,但配置 CI 拒绝它
- 监视模式有交互式过滤

<!-- 
来源参考：
- https://vitest.dev/guide/filtering.html
- https://vitest.dev/guide/cli.html
-->
