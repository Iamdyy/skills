---
name: vitest-configuration
description: "用 Vite 配置 Vitest 。config.ts 或维斯特。config.ts"
---

<a id="configuration"></a>

# 配置

Vitest 读取配置从 `vitest.config.ts` or `vite.config.ts`。它与 Vite 共享相同的配置格式。

<a id="basic-setup"></a>

## 基本设置

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // test options
  },
})
```

<a id="using-with-existing-vite-config"></a>

## 使用现有 Vite 配置

添加虚拟类型引用并使用 `test` property:

```ts
// vite.config.ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
  },
})
```

<a id="merging-configs"></a>

## 合并配置

如果您有单独的配置文件, 请使用 `mergeConfig`:

```ts
// vitest.config.ts
import { defineConfig, mergeConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(viteConfig, defineConfig({
  test: {
    environment: 'jsdom',
  },
}))
```

<a id="common-options"></a>

## 常见选项

```ts
defineConfig({
  test: {
    // Enable global APIs (describe, it, expect) without imports
    globals: true,
    
    // Test environment: 'node', 'jsdom', 'happy-dom'
    environment: 'node',
    
    // Setup files to run before each test file
    setupFiles: ['./tests/setup.ts'],
    
    // Include patterns for test files
    include: ['**/*.{test,spec}.{js,ts,jsx,tsx}'],
    
    // Exclude patterns
    exclude: ['**/node_modules/**', '**/dist/**'],
    
    // Limit test discovery to a directory (faster than broad excludes)
    dir: './src',

    // Test timeout in ms
    testTimeout: 5000,
    
    // Hook timeout in ms
    hookTimeout: 10000,
    
    // Coverage configuration (v4+: define `include`, no more `all`)
    coverage: {
      provider: 'v8', // or 'istanbul'
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
    },
    
    // Run each file in an isolated module graph (threads/forks pools only)
    isolate: true,
    
    // Pool: 'forks' (default), 'threads', 'vmForks', 'vmThreads'
    pool: 'forks',
    
    // v4+: pool options are top-level (poolOptions was removed)
    maxWorkers: 4,
    fileParallelism: true,
    
    // Clear mock call history before each test (v5: defaults to true)
    clearMocks: true,
    
    // Restore spies created with vi.spyOn between tests
    restoreMocks: true,
    
    // Retry failed tests
    retry: 0,
    
    // Stop after first failure
    bail: 0,

    // v5: repeat every test N times regardless of result (flaky-hunting)
    repeats: 0,
  },
})
```

<a id="v5-performance-config"></a>

## v5 性能配置

```ts
defineConfig({
  test: {
    // Persist transformed modules on disk, reused across reruns AND separate
    // processes (stable in v5; was experimental.fsModuleCache). Cache lives in
    // node_modules by default; clear with `vitest --clearCache`. Not for browser.
    fsModuleCache: true,

    // Inline projects that don't change the Vite config reuse the declaring
    // config's Vite server (default true) — shared files transformed once.
    // Set false if a plugin must be re-instantiated per project.
    sharedViteServer: true,

    // Inject CJS globals (module/exports/require/__filename/__dirname) into
    // every module (default true). Set false for stricter ESM-like scope.
    injectCjsGlobals: false,

    // Detect async resources leaking past a test file (slow; debugging only)
    detectAsyncLeaks: false,
  },
})
```

<a id="v4v5-config-changes"></a>

## v4/v5 配置变化

- **v5需要Vite QQ 6.4.0和Node QQ 22.1.20. (中文(简体) ).** `vite` 现在是一个必要的对等依赖( Yarn 用户必须 `yarn add -D vite`).
- **`clearMocks` 默认为 `true`** in v5 — `vi.clearAllMocks()` 运行在每次测试之前(清除历史、保存执行)。设置 `clearMocks: false` 因为旧行为。
- **默认内置工程继承 root 配置** (`extends` 默认为 `true`——包括Vite `plugins`/`resolve.alias`. Set `extends: false` 选择退出。 [高级项目](advanced-projects.md).
- **`testNamePattern` (`-t`匹配该 `>`-joined  全名** (`'math > adds'`),而非空间结合的杰斯特形式.
- **`vi.mock`/`vi.unmock`/`vi.hoisted` 必须是顶级的** ——窝点呼叫现在投出(他们之前只是被警告的).
- **池默认值为 `forks`** (儿童过程),不是 `threads`.
- **`poolOptions` removed** — `maxThreads`/`maxForks` 现在已经是顶级 `maxWorkers`; `singleThread`/`singleFork` become `maxWorkers: 1, isolate: false`; VM `memoryLimit` is `vmMemoryLimit`. `minWorkers` 被删除。
- **`workspace` removed** — use [`projects`](advanced-projects.md). `vitest.workspace.ts` 不再支持 。
- **`coverage.all` and `coverage.extensions` removed** ——默认只报告覆盖的文件;设置 `coverage.include` explicitly.
- **Simplified `exclude`** — only `node_modules`/`.git` 默认排除。使用 `test.dir` 至范围发现,或扩散 `configDefaults.exclude`.
- **配置不从父 dirs 抬头** — pass `--config` 在从子目录中运行时明确。
- **`.vitest` 工艺品目录** - 杂文报告`.vitest/blob/`), attachments (`.vitest/attachments/`)),以及 `html`/`json`/`junit` 记者现在都住在单人之下 `.vitest/` 目录; 向 `.gitignore`.
- **`test.sequential`/`describe.sequential`/`sequential` removed** — use `{ concurrent: false }`.
- `deps.optimizer.web` 重新命名为 `deps.optimizer.client`; `deps.inline`/`deps.external` 移动到下面 `server.deps`.

<a id="v51-additions"></a>

## v5.1 新增功能

- **`cache`** (default `true`存储每个文件的结果( )failed/duration/last 运行)用于运行失败和先慢文件 `--last-failed`; `cache.dir` 是无操作的——使用 `cacheDir`.
- **`experimental.recordDependencies`** + **`experimental.vcsProvider: 'mtime'`** back `--since-last-run` (see [特性过滤](features-filtering.md)). `vcsProvider` 也接受 `'git'` 或习惯 `VCSProvider`, whose `findChangedFiles` 现在收到 `resolver.getDependencies()`.
- **`ui: { enabled, theme: 'auto' | 'light' | 'dark' }`** — `ui: true` 缩写为 `{ enabled: true }`; `theme` 也适用于浏览器模式 UI.
- **`fakeTimers.fakeNodeBuiltins`** fakes `node:timers` and `node:timers/promises`.
- **`coverage.ignoreNode(node, type)`** (v8) 跳过生成的代码 : AST 节点; 返回 `true`, or `'ignore-this-and-nested-nodes'`.
- 在多项目运行中 `process.cwd()` 无论项目如何, 都留在Vitest 开始的地方 `root`; use `pool: 'forks'` 附加项目 `setupFiles` calling `process.chdir()` 如果测试需要的话。
- 在浏览器模式中,每个浏览器实例都算作一个工作者 `maxWorkers`.

<a id="conditional-configuration"></a>

## 有条件配置

Use `mode` or `process.env.VITEST` 用于测试特定配置 :

```ts
export default defineConfig(({ mode }) => ({
  plugins: mode === 'test' ? [] : [myPlugin()],
  test: {
    // test options
  },
}))
```

<a id="projects-monorepos"></a>

## 项目(摩纳哥)

在同一 Vitest 进程中运行不同的配置 :

```ts
defineConfig({
  test: {
    projects: [
      'packages/*',
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
          environment: 'jsdom',
        },
      },
    ],
  },
})
```

<a id="key-points"></a>

## 要点

- Vitest使用Vite的变换管道 - 相同 `resolve.alias`,插件工作
- `vitest.config.ts` 优先级高于 `vite.config.ts`
- Use `--config` 标记以指定自定义配置路径( 从 v5 中的子目录中需要)
- `process.env.VITEST` 设置为 `true` 运行测试时
- 测试配置用途 `test` 属性, 休息为 Vite 配置
- v5 requires **Vite >= 6.4.0** and **Node >= 22.12.0**; `vite` 是需要的对等依赖

<!-- 
来源参考：
- https://vitest.dev/guide/#configuring-vitest
- https://vitest.dev/config/
-->
