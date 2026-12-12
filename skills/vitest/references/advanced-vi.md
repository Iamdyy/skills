---
name: vi-utilities
description: "六. 嘲笑、计时器、公用事业的助手"
---

<a id="vi-utilities"></a>

# 水电费

The `vi` 帮助者提供模拟和实用功能。

```ts
import { vi } from 'vitest'
```

<a id="mock-functions"></a>

## 模拟函数

```ts
// Create mock
const fn = vi.fn()
const fnWithImpl = vi.fn((x) => x * 2)

// Check if mock
vi.isMockFunction(fn) // true

// Mock methods
fn.mockReturnValue(42)
fn.mockReturnValueOnce(1)
fn.mockResolvedValue(data)
fn.mockRejectedValue(error)
fn.mockImplementation(() => 'result')
fn.mockImplementationOnce(() => 'once')

// Clear/reset
fn.mockClear()    // Clear call history
fn.mockReset()    // Clear history + implementation
fn.mockRestore()  // Restore original (for spies)
```

<a id="spying"></a>

## 监视调用

```ts
const obj = { method: () => 'original' }

const spy = vi.spyOn(obj, 'method')
obj.method()

expect(spy).toHaveBeenCalled()

// Mock implementation
spy.mockReturnValue('mocked')

// Spy on getter/setter
vi.spyOn(obj, 'prop', 'get').mockReturnValue('value')
```

<a id="module-mocking"></a>

## 模块模拟

```ts
// Hoisted to top of file
vi.mock('./module', () => ({
  fn: vi.fn(),
}))

// Partial mock
vi.mock('./module', async (importOriginal) => ({
  ...(await importOriginal()),
  specificFn: vi.fn(),
}))

// Spy mode - keep implementation
vi.mock('./module', { spy: true })

// Import actual module inside mock
const actual = await vi.importActual('./module')

// Import as mock
const mocked = await vi.importMock('./module')
```

<a id="dynamic-mocking"></a>

## 动态模拟

```ts
// Not hoisted - use with dynamic imports
vi.doMock('./config', () => ({ key: 'value' }))
const config = await import('./config')

// Unmock
vi.doUnmock('./config')
vi.unmock('./module') // Hoisted
```

<a id="conditional-mocking--viwhen-v5"></a>

## 有条件的模拟——六时(v5)

特定的辩证间谍行为:

```ts
vi.when(spy)
  .calledWith(1).thenReturn('one')
  .calledWith(2).thenReturn('two')

// then* actions: thenReturn / thenThrow / thenResolve / thenReject (+ *Once)
// options: { times }, second arg { onUnmatched: 'throw' | 'passthrough' | fn }

vi.isWhenChain(w)  // type guard for a When chain
```

See [特性模拟](features-mocking.md) (单位:千美元) FIFO/LIFO 匹配和 `toHaveBeenExhausted`.

<a id="assertion-helpers--videfinehelper-41"></a>

## (原始内容存档于2017-03-26). Assertion 帮助者——vi.defineHelper (4.1+)

将可重复使用的断言函数围起来,从而将失败指向 **调用站点**,而不是在帮助者内部:

```ts
const expectValidUser = vi.defineHelper((user: unknown) => {
  expect(user).toHaveProperty('id')
  expect(user).toHaveProperty('email')
})

test('returns a valid user', async () => {
  expectValidUser(await fetchUser('alice')) // failures reported here
})
```

<a id="reset-modules"></a>

## 重置模块

```ts
// Clear module cache
vi.resetModules()

// Wait for dynamic imports
await vi.dynamicImportSettled()
```

<a id="fake-timers"></a>

## 假计时器

```ts
vi.useFakeTimers()

// Choose which timers to fake (toFake and toNotFake are mutually exclusive)
vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
vi.useFakeTimers({ toNotFake: ['setInterval'] })

// v5: Temporal is faked alongside Date when present on globalThis;
// exclude it with toNotFake: ['Temporal']

setTimeout(() => console.log('done'), 1000)

// Advance time
vi.advanceTimersByTime(1000)
vi.advanceTimersByTimeAsync(1000)  // For async callbacks
vi.advanceTimersToNextTimer()
vi.advanceTimersToNextFrame()      // requestAnimationFrame

// Run all timers
vi.runAllTimers()
vi.runAllTimersAsync()
vi.runOnlyPendingTimers()

// Clear timers
vi.clearAllTimers()

// Check state
vi.getTimerCount()
vi.isFakeTimers()

// Restore
vi.useRealTimers()
```

<a id="mock-datetime"></a>

## 模拟日期与时间

```ts
vi.setSystemTime(new Date('2024-01-01'))
expect(new Date().getFullYear()).toBe(2024)
// v5: also drives Temporal.Now when Temporal is available

vi.getMockedSystemTime()  // Get mocked date
vi.getRealSystemTime()    // Get real time (ms)
```

<a id="globalenv-mocking"></a>

## 模拟全局变量和环境变量

```ts
// Stub global
vi.stubGlobal('fetch', vi.fn())
vi.unstubAllGlobals()

// Stub environment
vi.stubEnv('API_KEY', 'test')
vi.stubEnv('NODE_ENV', 'test')
vi.unstubAllEnvs()
```

<a id="hoisted-code"></a>

## 节拍码

导入前运行代码 :

```ts
const mock = vi.hoisted(() => vi.fn())

vi.mock('./module', () => ({
  fn: mock, // Can reference hoisted variable
}))
```

<a id="waiting-utilities"></a>

## 等待公用事业

```ts
// Wait for callback to succeed
await vi.waitFor(async () => {
  const el = document.querySelector('.loaded')
  expect(el).toBeTruthy()
}, { timeout: 5000, interval: 100 })

// Wait for truthy value
const element = await vi.waitUntil(
  () => document.querySelector('.loaded'),
  { timeout: 5000 }
)
```

<a id="mock-object"></a>

## 模拟对象

隐藏对象的所有方法 :

```ts
const original = {
  method: () => 'real',
  nested: { fn: () => 'nested' },
}

const mocked = vi.mockObject(original)
mocked.method()  // undefined (mocked)
mocked.method.mockReturnValue('mocked')

// Spy mode
const spied = vi.mockObject(original, { spy: true })
spied.method()  // 'real'
expect(spied.method).toHaveBeenCalled()
```

<a id="test-configuration"></a>

## 测试配置

```ts
vi.setConfig({
  testTimeout: 10_000,
  hookTimeout: 10_000,
})

vi.resetConfig()
```

<a id="global-mock-management"></a>

## 全球模拟管理

```ts
vi.clearAllMocks()   // Clear all mock call history
vi.resetAllMocks()   // Reset + clear implementation
vi.restoreAllMocks() // Restore originals (spies)
```

<a id="vimocked-type-helper"></a>

## vi. mocked 类型帮助工具

模拟值的脚本帮助工具 :

```ts
import { myFn } from './module'
vi.mock('./module')

// Type as mock
vi.mocked(myFn).mockReturnValue('typed')

// Deep mocking
vi.mocked(myModule, { deep: true })

// Partial mock typing
vi.mocked(fn, { partial: true }).mockResolvedValue({ ok: true })
```

<a id="key-points"></a>

## 要点

- `vi.mock` 被挂起 - 使用 `vi.doMock` 用于动态嘲笑
- `vi.hoisted` 在模拟工厂里引用变量
- Use `vi.spyOn` 以监视现有方法(v4:支持构造器)
- Use `vi.when` 用于参数特定行为和 `vi.defineHelper` 证明帮助者
- 假定时器需要明确的设置和拆卸
- `vi.waitFor` 在主张通过之前再试

<!-- 
来源参考：
- https://vitest.dev/api/vi.html
-->
