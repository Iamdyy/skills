---
name: mocking
description: "模拟功能、模块、定时器和与vi公用事业的日期"
---

<a id="mocking"></a>

# 模拟

<a id="mock-functions"></a>

## 模拟函数

```ts
import { expect, vi } from 'vitest'

// Create mock function
const fn = vi.fn()
fn('hello')

expect(fn).toHaveBeenCalled()
expect(fn).toHaveBeenCalledWith('hello')

// With implementation
const add = vi.fn((a, b) => a + b)
expect(add(1, 2)).toBe(3)

// Mock return values
fn.mockReturnValue(42)
fn.mockReturnValueOnce(1).mockReturnValueOnce(2)
fn.mockResolvedValue({ data: true })
fn.mockRejectedValue(new Error('fail'))

// Mock implementation
fn.mockImplementation((x) => x * 2)
fn.mockImplementationOnce(() => 'first call')
```

`fn.mock.instances` (and `contexts`)每个呼叫有一个条目: `this` 用于普通调用, 或对象 `new` returned (`undefined` 如果建筑工扔了。 `mockReturnValue`/`mockResolvedValue` 当模拟者被召唤的时候,你应当抛下它。 `new`; use `mockImplementation` 用于上课。

`fn.mock.calls` 存储参数 **参考文献**。如果在调用后该参数发生变异,则断言见变异值;在调用时克隆(例如. `mockImplementation(arg => calls.push(structuredClone(arg)))`)需要预模拟状态时.

<a id="spying-on-objects"></a>

## 监视对象

```ts
const cart = {
  getTotal: () => 100,
}

const spy = vi.spyOn(cart, 'getTotal')
cart.getTotal()

expect(spy).toHaveBeenCalled()

// Mock implementation
spy.mockReturnValue(200)
expect(cart.getTotal()).toBe(200)

// Restore original
spy.mockRestore()
```

Since v4, `vi.spyOn`/`vi.fn` 能够嘲弄 **constructors** — provide a `function` or `class` 执行( 箭头函数抛出“ 不是构造器 ” ):

```ts
const Spy = vi.spyOn(cart, 'Apples').mockImplementation(class {
  getApples() { return 0 }
})
const instance = new Spy()
```

<a id="conditional-mocking-with-viwhen-v5"></a>

## 有条件地与vi. when(v5)混合

不写定义每个参数的行为 `if`/`switch` in `mockImplementation`:

```ts
vi.when(db.findById)
  .calledWith(1)
  .thenResolve({ id: 1, name: 'Ella' })
  .calledWith(2)
  .thenResolve({ id: 2, name: 'Gracie' })

// Actions: thenReturn / thenThrow / thenResolve / thenReject (+ *Once variants)
// `calledWith` supports asymmetric matchers
vi.when(sendEmail).calledWith(expect.stringContaining('@')).thenReturn({ ok: true })
```

- 行为匹配 **先进先出** (在宽度前有特定登记);对一种行为进行叠加动作消耗 **最后一个先出**, with `{ times }` 以限制。
- 处理无法匹配的通话 `{ onUnmatched: 'throw' | fn }` （默认回退到原实现）。
- 显示所有行为 `expect(w).toHaveBeenExhausted()`.

<a id="auto-cleanup-with-using"></a>

## 自动清除方式 `using`

在明确资源管理的运行时间(第24号+, TS 5.2+),声明 spies/mocks 与 `using` 当块退出时自动重置 —— 与 `vi.spyOn`, `vi.fn`, `vi.doMock`, and `vi.when`:

```ts
it('mocks console only here', () => {
  using spy = vi.spyOn(console, 'log').mockImplementation(() => {})
  debug('message')
  expect(spy).toHaveBeenCalled()
} ) // console.log restored automatically — no afterEach
```

<a id="module-mocking"></a>

## 模块模拟

`vi.mock`, `vi.unmock`, and `vi.hoisted` 在v5中,在函数、块或 `describe`/`test` callback **throws** (它只警告过) —— 保留在模块顶端。 使用 `vi.doMock`/`vi.doUnmock` 对于非热闹的, 内在的嘲弄。

```ts
// vi.mock is hoisted to top of file
vi.mock('./api', () => ({
  fetchUser: vi.fn(() => ({ id: 1, name: 'Mock' })),
}))

import { fetchUser } from './api'

test('mocked module', () => {
  expect(fetchUser()).toEqual({ id: 1, name: 'Mock' })
})
```

<a id="typed-mocks-with-import"></a>

### 输入的混音符 `import()`

Pass `import('./db.js')` 而不是字符串。TypeScript推断了模块类型,因此厂家的返回值是类型检查和 `importOriginal` 键入。 IDE renames/moves 也更新路径。

```ts
vi.mock(import('./db.js'), () => ({
  getUser: vi.fn(),
}))
```

<a id="partial-mock"></a>

### 部分摩克语

```ts
vi.mock(import('./utils'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    specificFunction: vi.fn(),
  }
})
```

<a id="auto-mock-with-spy"></a>

### 与间谍自动混合

```ts
// Keep implementation but spy on calls
vi.mock('./calculator', { spy: true })

import { add } from './calculator'

test('spy on module', () => {
  const result = add(1, 2) // Real implementation
  expect(result).toBe(3)
  expect(add).toHaveBeenCalledWith(1, 2)
})
```

<a id="manual-mocks-__mocks__"></a>

### 手动摩克( Mocks ) (__模拟__)

```
src/
  __mocks__/
    axios.ts      # Mocks 'axios'
  api/
    __mocks__/
      client.ts   # Mocks './client'
    client.ts
```

```ts
// Just call vi.mock with no factory
vi.mock('axios')
vi.mock('./api/client')
```

<a id="dynamic-mocking-vidomock"></a>

## 动态摩擦(六.doMock)

未悬挂 - 用于动态进口:

```ts
test('dynamic mock', async () => {
  vi.doMock('./config', () => ({
    apiUrl: 'http://test.local',
  }))
  
  const { apiUrl } = await import('./config')
  expect(apiUrl).toBe('http://test.local')
  
  vi.doUnmock('./config')
})
```

<a id="mock-timers"></a>

## 模拟计时器

```ts
import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('timers', () => {
  const fn = vi.fn()
  setTimeout(fn, 1000)
  
  expect(fn).not.toHaveBeenCalled()
  
  vi.advanceTimersByTime(1000)
  expect(fn).toHaveBeenCalled()
})

// Other timer methods
vi.runAllTimers()           // Run all pending timers
vi.runOnlyPendingTimers()   // Run only currently pending
vi.advanceTimersToNextTimer() // Advance to next timer
```

<a id="async-timer-methods"></a>

### Async 计时方法

```ts
test('async timers', async () => {
  vi.useFakeTimers()
  
  let resolved = false
  setTimeout(() => Promise.resolve().then(() => { resolved = true }), 100)
  
  await vi.advanceTimersByTimeAsync(100)
  expect(resolved).toBe(true)
})
```

<a id="mock-dates"></a>

## 模拟日期

```ts
vi.setSystemTime(new Date('2024-01-01'))
expect(new Date().getFullYear()).toBe(2024)

vi.useRealTimers() // Restore
```

v5 假计时器(和 `vi.setSystemTime` (没有他们使用) 也嘲笑 `Temporal` 当它在全球物体上, 不仅仅是 `Date`:

```ts
vi.setSystemTime(0)
Temporal.Now.instant().epochMilliseconds // 0

// keep Temporal native:
vi.useFakeTimers({ toNotFake: ['Temporal'] })
```

<a id="auto-advancing-and-tick-modes"></a>

### 自动推进和选中模式

当假定时器在, `vi.waitFor`/`vi.waitUntil` 预先计时器 `interval` 每次检查前,和 `expect.poll` 预缴款项 `interval` 在每次尝试失败后, 他们不会被吊死。 `vi.setTimerTickMode('interval' | 'nextTimerAsync')` 自行推进计时器: `interval` 在实时间隔(寿命有限的状态)上步骤假时间, `nextTimerAsync` 在每个宏任务(用于最终结算的代码)之后,点燃下一个待决定时器。

`vi.setSystemTime` 页:1 `now` 选项 `vi.useFakeTimers` 也接受 `Temporal.Instant`/`Temporal.ZonedDateTime`. Set `fakeTimers.fakeNodeBuiltins: true` 还伪造 `node:timers` and `node:timers/promises`.

<a id="mock-globals"></a>

## 模拟全球

```ts
vi.stubGlobal('fetch', vi.fn(() => 
  Promise.resolve({ json: () => ({ data: 'mock' }) })
))

// Restore
vi.unstubAllGlobals()
```

<a id="mock-environment-variables"></a>

## 模拟环境变量

```ts
vi.stubEnv('API_KEY', 'test-key')
expect(import.meta.env.API_KEY).toBe('test-key')

// Restore
vi.unstubAllEnvs()
```

<a id="clearing-mocks"></a>

## 清除雾雾

```ts
const fn = vi.fn()
fn()

fn.mockClear()       // Clear call history
fn.mockReset()       // Clear history + implementation
fn.mockRestore()     // Restore original (for spies)

// Global
vi.clearAllMocks()
vi.resetAllMocks()
vi.restoreAllMocks()
```

<a id="config-auto-reset"></a>

## 配置自动重置

```ts
// vitest.config.ts
defineConfig({
  test: {
    clearMocks: true,    // Clear call history before each test — v5 DEFAULT
    mockReset: true,     // Reset before each test
    restoreMocks: true,  // Restore after each test
    unstubEnvs: true,    // Restore env vars
    unstubGlobals: true, // Restore globals
  },
})
```

> **v5:** `clearMocks` 默认为 `true`因此模拟调用历史不再在测试之间泄露。模拟设置在测试机构之外(设置文件,模块顶层, `beforeAll`——在坚持测试运行之前,他们的录音通话被清除。 `clearMocks: false` 以恢复旧行为。

<a id="hoisted-variables-for-mocks"></a>

## 用于 Mocs 的自控变量

```ts
const mockFn = vi.hoisted(() => vi.fn())

vi.mock('./module', () => ({
  getData: mockFn,
}))

import { getData } from './module'

test('hoisted mock', () => {
  mockFn.mockReturnValue('test')
  expect(getData()).toBe('test')
})
```

<a id="v5-behavior-changes"></a>

## v5 行为变化

- **班级模拟器保留了原型方法.** `vi.fn(Dog)`, `vi.spyOn(obj, 'Dog')`, and `.mockImplementation(class …)` 现在把模拟器锁起来 `prototype` 执行,例如实例方法的工作和 `instanceof Dog` passes. `mockReset` 还原链条。
- **自动移动模块在浏览器中继续自动移动** ——其出口回升. `undefined` 除非你通过 `{ spy: true }` 或工厂

<a id="v4-behavior-changes"></a>

## v4 行为变化

- `vi.fn().getMockName()` returns `'vi.fn()'` (was `'spy'`; 快照显示 `[MockFunction]` 改为 `[MockFunction spy]`.
- `vi.restoreAllMocks` (and `restoreMocks: true`) now **只恢复 `vi.spyOn` spies**; 自动移动不受影响。 `.mockRestore` 仍然重放一个模拟器 implementation/state.
- `vi.fn().mock.invocationCallOrder` 开始于 `1` (最佳对等).
- 自动移动的获取器返回 `undefined` 默认; 自动混合的方法无法恢复。

<a id="key-points"></a>

## 要点

- Prefer `vi.mock` 用于模拟模块(热度 -- -- 进口前调用)
- Use `vi.doMock` 充满活力的非热闹的嘲弄
- Use `vi.when` (a) 具体论证行为; `using` 范围自动存储
- Use `{ spy: true }` 以保持执行,但跟踪呼叫
- `vi.hoisted` 在模拟工厂里引用变量
- Prefer `vi.mock(import('./mod'), factory)` 超过按类型检查的工厂的字符串路径

<!-- 
来源参考：
- https://vitest.dev/guide/mocking.html
- https://vitest.dev/guide/learn/mock-functions
- https://vitest.dev/api/vi.html
- https://vitest.dev/guide/recipes/conditional-mocking
- https://vitest.dev/guide/recipes/explicit-resources
-->
