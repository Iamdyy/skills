---
name: code-coverage
description: "V8或伊斯坦布尔供应商的代码覆盖范围"
---

<a id="code-coverage"></a>

# 代码覆盖

<a id="setup"></a>

## 配置

```bash
# Run tests with coverage
vitest run --coverage
```

<a id="configuration"></a>

## 配置

```ts
// vitest.config.ts
defineConfig({
  test: {
    coverage: {
      // Provider: 'v8' (default, faster) or 'istanbul' (more compatible)
      provider: 'v8',
      
      // Enable coverage
      enabled: true,
      
      // Reporters
      reporter: ['text', 'json', 'html'],
      
      // v4: define `include` to report uncovered files too.
      // Without it, only files loaded during the run are reported.
      include: ['src/**/*.{ts,tsx}'],
      
      // Exclusion is applied to files matched by `include`
      exclude: [
        '**/*.d.ts',
        '**/*.test.ts',
      ],
      
      // Thresholds
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },

      // v5 (v8 only): also cover node:child_process / node:worker_threads
      // spawned during the run (adds overhead via NODE_V8_COVERAGE)
      autoAttachSubprocess: false,
    },
  },
})
```

<a id="providers"></a>

## 提供方

<a id="v8-default"></a>

### V8（默认）

```bash
npm i -D @vitest/coverage-v8
```

- 快点,没有预装工具
- 使用 V8 本地覆盖
- v4 uses **AST- 基于重新绘图** (与伊斯坦布尔一样准确);预计在从v3升级时,覆盖数字会发生变化。
- 建议用于大多数项目

### Istanbul

```bash
npm i -D @vitest/coverage-istanbul
```

- 工具前编码
- 工作在任何领域 JS 运行时间
- 增加间接费用,但广泛兼容

<a id="reporters"></a>

## 报告器

```ts
coverage: {
  reporter: [
    'text',           // Terminal output
    'text-summary',   // Summary only
    'json',           // JSON file
    'html',           // HTML report
    'lcov',           // For CI tools
    'cobertura',      // XML format
  ],
  reportsDirectory: './coverage',
}
```

<a id="thresholds"></a>

## 阈值

如果覆盖率低于阈值,则测试失败:

```ts
coverage: {
  thresholds: {
    // Global thresholds
    lines: 80,
    functions: 75,
    branches: 70,
    statements: 80,
    
    // Per-file thresholds
    perFile: true,
    
    // Auto-update thresholds (for gradual improvement)
    // v5: a function receives (newThreshold, previousThreshold)
    autoUpdate: true,

    // v5: glob thresholds no longer inherit top-level `perFile` — set it per glob
    'src/utils/**': { lines: 80, perFile: true },
  },
}
```

<a id="ignoring-code"></a>

## 忽略代码

### V8

```ts
/* v8 ignore next -- @preserve */
function ignored() {
  return 'not covered'
}

/* v8 ignore start -- @preserve */
// All code here ignored
/* v8 ignore stop -- @preserve */
```

### Istanbul

```ts
/* istanbul ignore next -- @preserve */
function ignored() {}

/* istanbul ignore if -- @preserve */
if (condition) {
  // ignored
}
```

Note: `@preserve` 通过建设来保留评论 。

<a id="packagejson-scripts"></a>

## package.json 脚本

```json
{
  "scripts": {
    "test": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:coverage:watch": "vitest --coverage"
  }
}
```

<a id="vitest-ui-coverage"></a>

## Vitest UI 覆盖率

Enable HTML 维特的覆盖率 UI:

```ts
coverage: {
  enabled: true,
  reporter: ['text', 'html'],
}
```

运行与 `vitest --ui` 以视觉方式查看覆盖。

<a id="ci-integration"></a>

## CI 集成

```yaml
# GitHub Actions
- name: Run tests with coverage
  run: npm run test:coverage

- name: Upload coverage to Codecov
  uses: codecov/codecov-action@v3
  with:
    files: ./coverage/lcov.info
```

<a id="coverage-with-sharding"></a>

## 硬化覆盖

将覆盖从被压缩的运行合并( 缺省为 `.vitest/blob/`):

```bash
vitest run --shard=1/3 --coverage --reporter=blob
vitest run --shard=2/3 --coverage --reporter=blob
vitest run --shard=3/3 --coverage --reporter=blob

vitest --merge-reports --coverage --reporter=json
```

<a id="v5-changes"></a>

## v5 变更

- **`include`/`exclude` 匹配相对路径** (不是绝对的...)`contains`),因此图案捕捉到的文件少于v4——无通配符图案如: `'src'` means `src/**`。在升级后重新验证所报告文件集。
- **球阈值不会继承顶级 `perFile`** — set `perFile` 在每一个表 需要它。
- **`coverage.autoAttachSubprocess`** (v8)轨道 child-process/worker-thread 覆盖范围。
- **伊斯坦布尔搬到维护者那里 [`@vitest/istanbuljs`](https://github.com/vitest-dev/istanbuljs) fork**; v8 提供者将报告与有边框的内存合并。

<a id="v4-changes"></a>

## v4 变更

- **`coverage.all` and `coverage.extensions` removed** ——只报告覆盖的文件,除非 `coverage.include` 已经设定。
- **`coverage.ignoreEmptyLines` removed**;没有运行时代码的行不再计算.
- **`coverage.experimentalAstAwareRemapping` removed** — AST 重映射是V8的默认和唯一模式.
- 方案覆盖 API从 `vitest/coverage` to `vitest/node`.

<a id="key-points"></a>

## 要点

- V8更快,伊斯坦布尔更兼容
- Use `--coverage` 旗帜或 `coverage.enabled: true`
- Define `coverage.include` 以报告已发现的源文件
- 设定阈值以强制实施最小覆盖
- Use `@preserve` 注释以保留忽略提示(例如) `/* v8 ignore next -- @preserve */`)

<!-- 
来源参考：
- https://vitest.dev/guide/coverage.html
-->
