---
name: test-context-fixtures
description: "测试上下文,带有测试.extend(构建者模式)、瞄准镜和测试.override的自定义固定装置"
---

<a id="test-context--fixtures"></a>

# 测试上下文( F)

<a id="built-in-context"></a>

## 内建上下文

每个测试都收到上下文作为第一个论据:

```ts
test('context', ({ task, expect, skip, signal, annotate }) => {
  console.log(task.name)        // Test metadata (readonly)
  expect(1).toBe(1)             // Expect bound to this test
  skip(condition, 'reason')     // Skip dynamically
})
```

Properties:
- `task` ——测试元数据(名称,文件等).
- `expect` ——期望受此试验约束(同时进行快照试验需要).
- `skip(condition?, message?)` - 跳过测试
- `signal` (3.2+) — `AbortSignal` 中止于 timeout/cancel/bail
- `annotate(message, type?, attachment?)` (3.2+)——随附记者说明.
- `onTestFinished(fn)` / `onTestFailed(fn)` ——每一次试验 cleanup/handlers
- `bench` (v5)——基准定型(仅在 `*.bench.ts` files)

<a id="custom-fixtures--builder-pattern-41-recommended"></a>

## 自定义 Fixtures - 构建器模式(4.1+,建议)

`.extend(name, options?, fixture)` 自动推断类型。使用 `onCleanup` 用于拆解 :

```ts
import { test as baseTest } from 'vitest'

export const test = baseTest
  // Plain value — type inferred as { port: number; host: string }
  .extend('config', { port: 3000, host: 'localhost' })
  // Function fixture — can read previously defined fixtures
  .extend('server', async ({ config }, { onCleanup }) => {
    const server = await startServer(config)
    onCleanup(() => server.close()) // runs after test/scope ends
    return server
  })

test('uses server', ({ config, server }) => {
  expect(server.url).toContain(String(config.port))
})
```

> `onCleanup` 可调用 **每个固定位置一次**对于多种资源,可分为单独的固定装置。

<a id="fixture-options"></a>

### 固定选项

```ts
const test = baseTest
  .extend('metrics', { auto: true }, () => new Metrics())       // runs for every test
  .extend('config', { scope: 'worker' }, () => loadConfig())    // once per worker
  .extend('db', { scope: 'file' }, async ({ config }, { onCleanup }) => {
    const db = await createDatabase(config)
    onCleanup(() => db.close())
    return db
  })
  .extend('baseUrl', { injected: true }, () => 'http://localhost:3000') // overridable via config
```

<a id="object-syntax-playwright-compatible"></a>

## 对象语法( Playwright- 兼容)

使用 `use()` 回调; 必须手动宣布类型 :

```ts
const test = baseTest.extend<{ page: Page; baseUrl: string }>({
  page: async ({}, use) => {
    const page = await browser.newPage()
    await use(page)        // test runs here
    await page.close()     // cleanup after
  },
  baseUrl: 'http://localhost:3000',
})
```

Tuple 窗体设置选项 : `fixture: [async ({}, use) => {…}, { scope: 'file' }]`.

<a id="fixture-scopes-32"></a>

## 固定范围(3.2+)

| Scope | Lifetime | 能够访问 |
|-------|----------|------------|
| `test` (默认) | 每个测试 | 工人 + 文件 + 测试固定装置 + 内置上下文 |
| `file` | 每个文件一次 | 工人 + 文件固定装置 |
| `worker` | 每名工人的一次工序 | 仅工人固定装置 |

Only `test`-scoped 固定装置可以访问内置上下文(`task`, `expect`, …). In file/worker 固定装置的使用 `expect.getState().testPath` 用于文件路径。默认情况下,每个文件都是自己的工作者,所以 `file` and `worker` 行为相同,除非 [隔离已禁用](features-concurrency.md).

<a id="injected-fixtures-per-project-values"></a>

## 注入的固定装置(每个项目值)

```ts
// fixtures.ts
const test = baseTest.extend('url', { injected: true }, '/default')

// vitest.config.ts — provide per project
defineConfig({
  test: {
    projects: [
      { test: { name: 'prod', provide: { url: 'https://prod' } } },
    ],
  },
})
```

读取没有定着的原始值 `import { inject } from 'vitest'`.

<a id="overriding-fixtures--testoverride-41"></a>

## 固定装置——测试.覆盖(4.1+)

`test.override` 替换套房及其子女的固定值(替换已贬值的套房) `test.scoped`):

```ts
describe('production', () => {
  test
    .override('config', { port: 8080, host: 'api.example.com' })
    .override('debug', false)        // chainable

  test('uses prod config', ({ server }) => {
    expect(server.url).toBe('http://api.example.com:8080')
  })
})

// Function override (reads other fixtures) with cleanup
test.override('db', async ({ config }, { onCleanup }) => {
  const db = await createTestDatabase(config)
  onCleanup(() => db.drop())
  return db
})
```

您不能引入新定着或更改 `scope`/`auto` via `override`; use `test.extend` 用于新的固定装置。

<a id="composing--hooks"></a>

## 编译钩( H)

扩展已扩展的测试,并在扩展时使用有类型意识的钩子 `test`:

```ts
import { test as dbTest } from './db-test'

export const test = dbTest.extend('user', ({ db }) => db.createUser())

test.beforeEach(({ db }) => db.seed())            // sees fixtures
test.beforeAll(({ db }) => db.migrate())          // file/worker fixtures only (4.1+)
test.aroundAll(async (run, { db }) => db.tx(run))
```

<a id="key-points"></a>

## 要点

- 更喜欢 **构建器图案** ——类型推断,通过. `onCleanup`
- 修饰是懒惰的——只有在解构时才初始化.
- 总是解构 `{ db }` (not `context.db`)
- Use `{ scope: 'file' | 'worker' }` 费用高昂的共享资源
- Use `test.override` (not `test.scoped`) 改变每套套套件的固定值
- Use `{ injected: true }` + project `provide` 按项目价值计算

<!-- 
来源参考：
- https://vitest.dev/guide/test-context.html
-->
