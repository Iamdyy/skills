---
name: describe-api
description: "describe/suite 用于将测试组合成逻辑块"
---

<a id="describe-api"></a>

# 测试套件 API

将相关测试分解为组装和共享设置的套房.

<a id="basic-usage"></a>

## 基本用途

```ts
import { describe, expect, test } from 'vitest'

describe('Math', () => {
  test('adds numbers', () => {
    expect(1 + 1).toBe(2)
  })

  test('subtracts numbers', () => {
    expect(3 - 1).toBe(2)
  })
})

// Alias: suite
import { suite } from 'vitest'
suite('equivalent to describe', () => {})
```

<a id="nested-suites"></a>

## 嵌入式套装

```ts
describe('User', () => {
  describe('when logged in', () => {
    test('shows dashboard', () => {})
    test('can update profile', () => {})
  })

  describe('when logged out', () => {
    test('shows login page', () => {})
  })
})
```

<a id="suite-options"></a>

## 套件选项

```ts
// All tests inherit options
describe('slow tests', { timeout: 30_000 }, () => {
  test('test 1', () => {}) // 30s timeout
  test('test 2', () => {}) // 30s timeout
})
```

<a id="suite-modifiers"></a>

## 套件修改器

<a id="skip-suites"></a>

### 跳过西装

```ts
describe.skip('skipped suite', () => {
  test('wont run', () => {})
})

// Conditional
describe.skipIf(process.env.CI)('not in CI', () => {})
describe.runIf(!process.env.CI)('only local', () => {})
```

<a id="focus-suites"></a>

### 焦点组合

```ts
describe.only('only this suite runs', () => {
  test('runs', () => {})
})
```

<a id="todo-suites"></a>

### 待办套装

```ts
describe.todo('implement later')
```

<a id="concurrent-suites"></a>

### 并行诉讼

```ts
// All tests run in parallel
describe.concurrent('parallel tests', () => {
  test('test 1', async ({ expect }) => {})
  test('test 2', async ({ expect }) => {})
})
```

<a id="opt-out-of-concurrency"></a>

### 切换货币

`describe.sequential` was **在v5中删除**. Use `{ concurrent: false }` 从中选择套房 inherited/global 货币 :

```ts
describe.concurrent('parallel', () => {
  test('concurrent 1', async () => {})

  describe('must be sequential', { concurrent: false }, () => {
    test('step 1', async () => {})
    test('step 2', async () => {})
  })
})
```

<a id="shuffle-tests"></a>

### 洗牌测试

```ts
describe.shuffle('random order', () => {
  test('test 1', () => {})
  test('test 2', () => {})
  test('test 3', () => {})
})

// Or with option
describe('random', { shuffle: true }, () => {})
```

<a id="parameterized-suites"></a>

## 参数化套件

<a id="describeeach"></a>

### 描述.each (每个)

```ts
describe.each([
  { name: 'Chrome', version: 100 },
  { name: 'Firefox', version: 90 },
])('$name browser', ({ name, version }) => {
  test('has version', () => {
    expect(version).toBeGreaterThan(0)
  })
})
```

<a id="describefor"></a>

### 描述. for

```ts
describe.for([
  ['Chrome', 100],
  ['Firefox', 90],
])('%s browser', ([name, version]) => {
  test('has version', () => {
    expect(version).toBeGreaterThan(0)
  })
})
```

<a id="hooks-in-suites"></a>

## 穿着西装的钩子

```ts
describe('Database', () => {
  let db

  beforeAll(async () => {
    db = await createDb()
  })

  afterAll(async () => {
    await db.close()
  })

  beforeEach(async () => {
    await db.clear()
  })

  test('insert works', async () => {
    await db.insert({ name: 'test' })
    expect(await db.count()).toBe(1)
  })
})
```

<a id="modifier-combinations"></a>

## 修改器组合

修饰器可以连锁:

```ts
describe.skip.concurrent('skipped concurrent', () => {})
describe.only.shuffle('only and shuffled', () => {})
```

<a id="key-points"></a>

## 要点

- 顶级测试属于隐性文件套件
- 巢穴套房继承父的选项( 超时、 重试、 货币等) 。
- 钩子被固定在套房和套房里
- Use `describe.concurrent` 与上下文有关的 `expect` 用于快照
- 洗牌顺序取决于 `sequence.seed` config
- `describe.sequential` 在v5中被删除 – 使用 `{ concurrent: false }`

<!-- 
来源参考：
- https://vitest.dev/api/describe.html
-->
