---
name: expect-api
description: "与匹配者、不对称匹配者和自定义匹配者进行对比"
---

<a id="expect-api"></a>

# 断言 API

Vitest使用与Jest兼容的Chai断言 API.

<a id="basic-assertions"></a>

## 基本请求

```ts
import { expect, test } from 'vitest'

test('assertions', () => {
  // Equality
  expect(1 + 1).toBe(2)              // Strict equality (===)
  expect({ a: 1 }).toEqual({ a: 1 }) // Deep equality

  // Truthiness
  expect(true).toBeTruthy()
  expect(false).toBeFalsy()
  expect(null).toBeNull()
  expect(undefined).toBeUndefined()
  expect('value').toBeDefined()

  // Numbers
  expect(10).toBeGreaterThan(5)
  expect(10).toBeGreaterThanOrEqual(10)
  expect(5).toBeLessThan(10)
  expect(0.1 + 0.2).toBeCloseTo(0.3, 5)

  // Strings
  expect('hello world').toMatch(/world/)
  expect('hello').toContain('ell')

  // Arrays
  expect([1, 2, 3]).toContain(2)
  expect([{ a: 1 }]).toContainEqual({ a: 1 })
  expect([1, 2, 3]).toHaveLength(3)

  // Objects
  expect({ a: 1, b: 2 }).toHaveProperty('a')
  expect({ a: 1, b: 2 }).toHaveProperty('a', 1)
  expect({ a: { b: 1 } }).toHaveProperty('a.b', 1)
  expect({ a: 1 }).toMatchObject({ a: 1 })

  // Types
  expect('string').toBeTypeOf('string')
  expect(new Date()).toBeInstanceOf(Date)
})
```

<a id="negation"></a>

## 否定断言

```ts
expect(1).not.toBe(2)
expect({ a: 1 }).not.toEqual({ a: 2 })
```

<a id="error-assertions"></a>

## 请求错误

```ts
// Sync errors - wrap in function
expect(() => throwError()).toThrow()
expect(() => throwError()).toThrow('message') // string = substring of the message
expect(() => throwError()).toThrow(/pattern/)
expect(() => throwError()).toThrow(CustomError)

// v5: toThrow('') matches ANY message (empty string is a substring of all).
// To assert an empty message, match the pattern: .toThrow(/^$/)

// Async errors - use rejects
await expect(asyncThrow()).rejects.toThrow('error')
```

<a id="promise-assertions"></a>

## 承诺请求

```ts
// Resolves
await expect(Promise.resolve(1)).resolves.toBe(1)
await expect(fetchData()).resolves.toEqual({ data: true })

// Rejects
await expect(Promise.reject('error')).rejects.toBe('error')
await expect(failingFetch()).rejects.toThrow()
```

> **v5:** 未经期待的Aync 断言(`resolves`, `rejects`, `toMatchFileSnapshot`) now **测试失败** – v4 只打印了警告, 并在结尾自动等待 。 `await` them.

<a id="spymock-assertions"></a>

## 监视与模拟断言

```ts
const fn = vi.fn()
fn('arg1', 'arg2')
fn('arg3')

expect(fn).toHaveBeenCalled()
expect(fn).toHaveBeenCalledTimes(2)
expect(fn).toHaveBeenCalledWith('arg1', 'arg2')
expect(fn).toHaveBeenLastCalledWith('arg3')
expect(fn).toHaveBeenNthCalledWith(1, 'arg1', 'arg2')

expect(fn).toHaveReturned()
expect(fn).toHaveReturnedWith(value)

// v4 additions
expect(fn).toHaveBeenCalledExactlyOnceWith('arg1', 'arg2')
expect(fnA).toHaveBeenCalledBefore(fnB)
expect(fnA).toHaveBeenCalledAfter(fnB)
```

<a id="chai-style-spy-assertions-41"></a>

### Chai-Style间谍间谍(4.1+)

与Sinon-chai兼容的别名,在从Sinon移民时有用:

```ts
expect(spy).to.have.been.called
expect(spy).to.have.been.calledOnce
expect(spy).to.have.been.calledWith('arg1', 'arg2')
expect(spy).to.have.been.calledOnceWith('arg')
```

<a id="conditional-mock-exhaustion-v5"></a>

### 有条件的Mock 用尽(v5)

显示 `vi.when` 行为被消耗:

```ts
const w = vi.when(spy).calledWith(1).thenReturnOnce('a')
spy(1)
expect(w).toHaveBeenExhausted()
```

<a id="asymmetric-matchers"></a>

## 非对称匹配器

内部使用 `toEqual`, `toHaveBeenCalledWith`, etc:

```ts
expect({ id: 1, name: 'test' }).toEqual({
  id: expect.any(Number),
  name: expect.any(String),
})

expect({ a: 1, b: 2, c: 3 }).toEqual(
  expect.objectContaining({ a: 1 })
)

expect([1, 2, 3, 4]).toEqual(
  expect.arrayContaining([1, 3])
)

expect('hello world').toEqual(
  expect.stringContaining('world')
)

expect('hello world').toEqual(
  expect.stringMatching(/world$/)
)

expect({ value: null }).toEqual({
  value: expect.anything() // Matches anything except null/undefined
})

// Negate with expect.not
expect([1, 2]).toEqual(
  expect.not.arrayContaining([3])
)

// toBeOneOf - value matches any option (great for optional props)
expect(user).toEqual({
  name: expect.any(String),
  middleName: expect.toBeOneOf([expect.any(String), undefined]),
})

// schemaMatching (4.0+) - matches any Standard Schema (Zod, Valibot, ArkType)
import { z } from 'zod'
expect(payload).toEqual({
  email: expect.schemaMatching(z.string().email()),
})
expect(repo.save).toHaveBeenCalledWith(expect.schemaMatching(UserSchema))
```

<a id="soft-assertions"></a>

## 软请求

Prefer `expect.soft` for **非关键断言** 它标志着测试失败,但仍在继续,所以所有失败都一起报告:

```ts
expect.soft(response.status).toBe(200) // non-critical, keeps going
expect.soft(response.headers.get('x-id')).toBeTruthy()
expect(response.body).toBeDefined() // critical: hard expect stops on failure
```

<a id="type-narrowing-assertions-40"></a>

## 窄轴(4.0+)

`expect.assert` 运行时抛出 **and** 缩小类型Script类型(不同于 `toBeTruthy`/`toBeDefined`时,返回 `void`):

```ts
const user = cache.get('alice') // { id, name } | undefined
expect.assert(user)             // throws if undefined, narrows below
expect(user.name).toBe('Alice') // no `!`, no `as`

// Narrows typeof / instanceof too
expect.assert(typeof input === 'string')
input.toUpperCase()

// Chai assert helpers via the same namespace
expect.assert.isDefined(maybeUser)
expect.assert.instanceOf(error, MyError)
```

### `expect.unreachable`

类型是 `(message?: string) => never`,所以一个平坦的 `if` 被歧视的工会 `assert` helpers:

```ts
const result = v.safeParse(UserSchema, input) // { success: true, output } | { success: false, ... }
if (!result.success)
  expect.unreachable('should parse')
expect(result.output.age).toBe(25) // narrowed to the success branch
```

还用它来标记不能运行的树枝,例如: `await` 应投,或 `default` 案件详尽无遗 `switch`.

<a id="poll-assertions"></a>

## 民意调查

重试直到通过( 装有假定时器, 定时器是自动升级的) `interval` 每次尝试失败后 :

```ts
await expect.poll(() => fetchStatus()).toBe('ready')

await expect.poll(
  () => document.querySelector('.element'),
  { interval: 100, timeout: 5000 }
).toBeTruthy()
```

> **v5:** `expect.poll` now **当它过时时拒绝它** (v4 仍然可以传递延迟尝试。) 回调收到一个 `AbortSignal` 在超时中止, 以便取消飞行中的工作 :

```ts
await expect.poll(async ({ signal }) => {
  const res = await fetch('/api/status', { signal })
  return res.status
}, { timeout: 1000 }).toBe(200)
```

<a id="assertion-count"></a>

## 自动计数

```ts
test('async assertions', async () => {
  expect.assertions(2) // Exactly 2 assertions must run
  
  await doAsync((data) => {
    expect(data).toBeDefined()
    expect(data.id).toBe(1)
  })
})

test('at least one', () => {
  expect.hasAssertions() // At least 1 assertion must run
})
```

<a id="extending-matchers"></a>

## 扩展匹配者

```ts
expect.extend({
  toBeWithinRange(received, floor, ceiling) {
    const pass = received >= floor && received <= ceiling
    return {
      pass,
      message: () => 
        `expected ${received} to be within range ${floor} - ${ceiling}`,
    }
  },
})

test('custom matcher', () => {
  expect(100).toBeWithinRange(90, 110)
})
```

在一个匹配者, `this.equals(a, b, customTesters)` 没有比较 `Map`/`Set` 内容; 匹配 `toEqual`, pass `[...this.customTesters, this.utils.iterableEquality]` 作为第三个论点。

<a id="typescript-declarations-v5"></a>

### 类型脚本声明 (v5)

The `Matchers` 界面现在使用 **第一个返回类型** (`R`)和收到的第二类型(`T`). `R` is `void` synchronously, `Promise<void>` through `.resolves`/`.rejects`/`expect.poll`/`expect.element`:

```ts
import 'vitest'

declare module 'vitest' {
  interface Matchers<R, T> {
    toBeFoo: () => R
    toEqualTyped: (expected: T) => R // T mirrors the received value's type
  }
}
```

引用断言类型也首先需要返回类型: `Assertion<void, string>` (sync) / `Assertion<Promise<void>, string>` (async). v5 不再读取来自全球的匹配者 `jest.Matchers` 接口 - 增强 `vitest.Matchers` separately.

<a id="snapshot-assertions"></a>

## 快照显示

```ts
expect(data).toMatchSnapshot()
expect(data).toMatchInlineSnapshot(`{ "id": 1 }`)
await expect(result).toMatchFileSnapshot('./expected.json')

expect(() => throw new Error('fail')).toThrowErrorMatchingSnapshot()
```

<a id="key-points"></a>

## 要点

- Use `toBe` 对于原始人, `toEqual` for objects/arrays
- `toStrictEqual` 检查未定义的属性和数组稀疏度
- Always `await` Async 断言(`resolves`, `rejects`, `poll`)
- 使用上下文 `expect` 在同时进行测试以正确跟踪
- `toThrow` 需要将同步代码包在一个函数中
- Use `expect.soft` 非关键主张; 硬性储备 `expect` 必须经过条件
- Use `expect.assert` (not `toBeTruthy`当您还需要 TypeScript 缩小时

<!-- 
来源参考：
- https://vitest.dev/api/expect.html
- https://vitest.dev/guide/recipes/type-narrowing
- https://vitest.dev/guide/recipes/schema-matching
-->
