---
name: lifecycle-hooks
description: "beforeEach, afterEach, beforeAll, afterAll和周围的钩子"
---

<a id="lifecycle-hooks"></a>

# 生命周期钩

<a id="basic-hooks"></a>

## 基本钩

```ts
import { afterAll, afterEach, beforeAll, beforeEach, test } from 'vitest'

beforeAll(async () => {
  // Runs once before all tests in file/suite
  await setupDatabase()
})

afterAll(async () => {
  // Runs once after all tests in file/suite
  await teardownDatabase()
})

beforeEach(async () => {
  // Runs before each test
  await clearTestData()
})

afterEach(async () => {
  // Runs after each test
  await cleanupMocks()
})
```

<a id="cleanup-return-pattern"></a>

## 清理返回模式

返回清理函数从 `before*` hooks:

```ts
beforeAll(async () => {
  const server = await startServer()
  
  // Returned function runs as afterAll
  return async () => {
    await server.close()
  }
})

beforeEach(async () => {
  const connection = await connect()
  
  // Runs as afterEach
  return () => connection.close()
})
```

<a id="scoped-hooks"></a>

## 范围钩

Hooks适用于目前的套房和嵌套房:

```ts
describe('outer', () => {
  beforeEach(() => console.log('outer before'))
  
  test('test 1', () => {}) // outer before → test
  
  describe('inner', () => {
    beforeEach(() => console.log('inner before'))
    
    test('test 2', () => {}) // outer before → inner before → test
  })
})
```

<a id="hook-timeout"></a>

## Hook 超时

```ts
beforeAll(async () => {
  await slowSetup()
}, 30_000) // 30 second timeout
```

<a id="around-hooks"></a>

## 在虎克周围

环绕测试 setup/teardown 语境 :

```ts
import { aroundEach, test } from 'vitest'

// Wrap each test in database transaction
aroundEach(async (runTest) => {
  await db.beginTransaction()
  await runTest() // Must be called!
  await db.rollback()
})

test('insert user', async () => {
  await db.insert({ name: 'Alice' })
  // Automatically rolled back after test
})
```

### aroundAll

环绕整个套件 :

```ts
import { aroundAll, test } from 'vitest'

aroundAll(async (runSuite) => {
  console.log('before all tests')
  await runSuite() // Must be called!
  console.log('after all tests')
})
```

<a id="multiple-around-hooks"></a>

### 钩子周围的多个

像洋葱层一样粘着:

```ts
aroundEach(async (runTest) => {
  console.log('outer before')
  await runTest()
  console.log('outer after')
})

aroundEach(async (runTest) => {
  console.log('inner before')
  await runTest()
  console.log('inner after')
})

// Order: outer before → inner before → test → inner after → outer after
```

<a id="test-hooks"></a>

## 测试钩

内置测试机体 :

```ts
import { onTestFailed, onTestFinished, test } from 'vitest'

test('with cleanup', () => {
  const db = connect()
  
  // Runs after test finishes (pass or fail)
  onTestFinished(() => db.close())
  
  // Only runs if test fails
  onTestFailed(({ task }) => {
    console.log('Failed:', task.result?.errors)
  })
  
  db.query('SELECT * FROM users')
})
```

<a id="reusable-cleanup-pattern"></a>

### 可重复使用的清理模式

```ts
function useTestDb() {
  const db = connect()
  onTestFinished(() => db.close())
  return db
}

test('query users', () => {
  const db = useTestDb()
  expect(db.query('SELECT * FROM users')).toBeDefined()
})

test('query orders', () => {
  const db = useTestDb() // Fresh connection, auto-closed
  expect(db.query('SELECT * FROM orders')).toBeDefined()
})
```

<a id="concurrent-test-hooks"></a>

## 同步测试钩

对于同时进行的测试,使用上下文的钩:

```ts
test.concurrent('concurrent', ({ onTestFinished }) => {
  const resource = allocate()
  onTestFinished(() => resource.release())
})
```

<a id="extended-test-hooks"></a>

## 扩展测试钩

With `test.extend`,钩子具有类型意识,必须调用扩展的 `test`:

```ts
const test = base
  .extend('db', { scope: 'file' }, async ({}, { onCleanup }) => {
    const db = await createDb()
    onCleanup(() => db.close())
    return db
  })

// Test-level hooks see fixtures
test.beforeEach(({ db }) => db.seed())
test.afterEach(({ db }) => db.clear())

// Suite-level hooks (4.1+) can access file/worker-scoped fixtures
test.beforeAll(({ db }) => db.createUsers())
test.aroundAll(async (runSuite, { db }) => db.transaction(runSuite))
```

套装级钩子( S)`beforeAll`/`afterAll`/`aroundAll`只见 **file/worker-scoped** 固定装置,以及 **global** `beforeAll`/`afterAll` 无法访问自定义定着器- 使用 `test.beforeAll` etc.

<a id="hook-execution-order"></a>

## Hook 执行命令

默认顺序( 锁定) :
1. `beforeAll` (按顺序排列)
2. `beforeEach` (按顺序排列)
3. Test
4. `afterEach` (反向顺序)
5. `afterAll` (反向顺序)

配置为 `sequence.hooks`:

```ts
defineConfig({
  test: {
    sequence: {
      hooks: 'list', // 'stack' (default), 'list', 'parallel'
    },
  },
})
```

<a id="key-points"></a>

## 要点

- 类型检查时不调用钩子
- 返回清理函数从 `before*` 为避免 `after*` duplication
- `aroundEach`/`aroundAll` 必须呼叫 `runTest()`/`runSuite()`
- `onTestFinished` 总是运行, 即使测试失败
- 使用上下文钩子进行并行测试

<!-- 
来源参考：
- https://vitest.dev/api/hooks.html
-->
