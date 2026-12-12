---
name: test-api
description: "test/it 用于使用修改器定义测试的函数"
---

<a id="test-api"></a>

# 测试 API

<a id="basic-test"></a>

## 基本测试

```ts
import { expect, test } from 'vitest'

test('adds numbers', () => {
  expect(1 + 1).toBe(2)
})

// Alias: it
import { it } from 'vitest'

it('works the same', () => {
  expect(true).toBe(true)
})
```

<a id="async-tests"></a>

## 同步测试

```ts
test('async test', async () => {
  const result = await fetchData()
  expect(result).toBeDefined()
})

// Promises are automatically awaited
test('returns promise', () => {
  return fetchData().then(result => {
    expect(result).toBeDefined()
  })
})
```

<a id="test-options"></a>

## 测试选项

```ts
// Timeout (default: 5000ms)
test('slow test', async () => {
  // ...
}, 10_000)

// Or with options object
test('with options', { timeout: 10_000, retry: 2 }, async () => {
  // ...
})
```

<a id="test-modifiers"></a>

## 测试修改器

<a id="skip-tests"></a>

### 跳过测试

```ts
test.skip('skipped test', () => {
  // Won't run
})

// Conditional skip
test.skipIf(process.env.CI)('not in CI', () => {})
test.runIf(process.env.CI)('only in CI', () => {})

// Dynamic skip via context
test('dynamic skip', ({ skip }) => {
  skip(someCondition, 'reason')
  // ...
})
```

<a id="focus-tests"></a>

### 焦点测试

```ts
test.only('only this runs', () => {
  // Other tests in file are skipped
})
```

<a id="todo-tests"></a>

### 待办事宜测试

```ts
test.todo('implement later')

test.todo('with body', () => {
  // Not run, shows in report
})
```

<a id="failing-tests"></a>

### 测试失败

```ts
test.fails('expected to fail', () => {
  expect(1).toBe(2) // Test passes because assertion fails
})
```

<a id="concurrent-tests"></a>

### 同时进行测试

```ts
// Run tests in parallel
test.concurrent('test 1', async ({ expect }) => {
  // Use context.expect for concurrent tests
  expect(await fetch1()).toBe('result')
})

test.concurrent('test 2', async ({ expect }) => {
  expect(await fetch2()).toBe('result')
})
```

<a id="opt-out-of-concurrency"></a>

### 切换货币

`test.sequential` was **在v5中删除**. Use `concurrent: false` 选择不使用已继承或全局配置的货币的测试:

```ts
test('must run alone', { concurrent: false }, async () => {})
```

<a id="parameterized-tests"></a>

## 参数化测试

<a id="testeach"></a>

### 测试。

```ts
test.each([
  [1, 1, 2],
  [1, 2, 3],
  [2, 1, 3],
])('add(%i, %i) = %i', (a, b, expected) => {
  expect(a + b).toBe(expected)
})

// With objects
test.each([
  { a: 1, b: 1, expected: 2 },
  { a: 1, b: 2, expected: 3 },
])('add($a, $b) = $expected', ({ a, b, expected }) => {
  expect(a + b).toBe(expected)
})

// Template literal
test.each`
  a    | b    | expected
  ${1} | ${1} | ${2}
  ${1} | ${2} | ${3}
`('add($a, $b) = $expected', ({ a, b, expected }) => {
  expect(a + b).toBe(expected)
})
```

<a id="testfor"></a>

### 测试. for

首选 `.each` - 不扩散阵列:

```ts
test.for([
  [1, 1, 2],
  [1, 2, 3],
])('add(%i, %i) = %i', ([a, b, expected], { expect }) => {
  // Second arg is TestContext
  expect(a + b).toBe(expected)
})
```

> **v5:** 标题格式化为 `pretty-format`,然后通过一个插值插入字符串 `$` 占位符为 **不再引用** (`case $id` → `case a1`, not `case 'a1'`) 内插值长度上限为 `taskTitleValueFormatTruncate` (default 40).

<a id="test-context"></a>

## 测试上下文

第一个论点提供了上下文公用事业:

```ts
test('with context', ({ expect, skip, task, signal, annotate }) => {
  console.log(task.name)        // Test metadata
  skip(someCondition, 'reason') // Skip dynamically
  expect(1).toBe(1)             // Context-bound expect
})

// signal (3.2+): AbortSignal aborted on timeout/cancel/bail
test('aborts on timeout', async ({ signal }) => {
  await fetch('/resource', { signal })
}, 2000)

// annotate (3.2+): attach notes shown by the reporter
test('annotated', async ({ annotate }) => {
  await annotate('see issue #123', 'issues')
})
```

<a id="custom-test-with-fixtures"></a>

## 自定义测试

更喜欢 **构建器图案** (4.1+)用于自动类型推论:

```ts
import { test as base } from 'vitest'

const test = base
  .extend('db', async ({}, { onCleanup }) => {
    const db = await createDb()
    onCleanup(() => db.close()) // runs after the test/scope
    return db
  })

test('query', async ({ db }) => {
  const users = await db.query('SELECT * FROM users')
  expect(users).toBeDefined()
})
```

See [特性文字](features-context.md) 以瞄准镜盟誓, `test.override`,和 Playwright 兼容的对象语法。

<a id="retry-configuration"></a>

## 重试配置

```ts
test('flaky test', { retry: 3 }, async () => {
  // Retries up to 3 times on failure
})

// Advanced retry options
test('with delay', {
  retry: {
    count: 3,
    delay: 1000,
    condition: /timeout/i, // Only retry on timeout errors
  },
}, async () => {})
```

<a id="tags"></a>

## 标签

标记必须先在配置中声明,然后应用于测试(4.1+):

```ts
test('database test', { tags: ['db', 'slow'] }, async () => {})

// Run with a tag expression:
// vitest --tagsFilter "db && !flaky"
```

See [特性测试标签( T)](features-test-tags.md) 用于定义标记和过滤语法。

<a id="benchmarks-v5"></a>

## 基准测试（v5）

`bench` 不再是顶级导入——它是一个 [测试文本固定](features-benchmarking.md) 内部使用 `test()`:

```ts
// file must match benchmark.include (e.g. *.bench.ts)
test('sort', async ({ bench }) => {
  await bench('Array.sort', () => [3, 1, 2].sort()).run()
})
```

<a id="key-points"></a>

## 要点

- 传递选项为 **第二个参数**; 3rd- arg 选项对象在 v4 中被删除( 仍然允许后面的超时号)
- 没有尸体的试验标记为: `todo`
- `test.only` 丢入 CI  除非我们... `allowOnly: true`
- 使用上下文 `expect` 用于同时测试和快照
- 函数名称如果以第一个参数通过, 则用作测试名称
- `test.sequential` 在v5中被删除 – 使用 `{ concurrent: false }`

<!-- 
来源参考：
- https://vitest.dev/api/test.html
-->
