---
name: testing
description: "单位测试仓库和组件@pinia/testing"
---

<a id="testing-stores"></a>

# 测试存储

<a id="unit-testing-stores"></a>

## 单位测试存储器

为每个测试创建新 pinia 实例 :

```ts
import { setActivePinia, createPinia } from 'pinia'
import { useCounterStore } from '../src/stores/counter'

describe('Counter Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('increments', () => {
    const counter = useCounterStore()
    expect(counter.n).toBe(0)
    counter.increment()
    expect(counter.n).toBe(1)
  })
})
```

<a id="with-plugins"></a>

### 带有插件

```ts
import { setActivePinia, createPinia } from 'pinia'
import { createApp } from 'vue'
import { somePlugin } from '../src/stores/plugin'

const app = createApp({})

beforeEach(() => {
  const pinia = createPinia().use(somePlugin)
  app.use(pinia)
  setActivePinia(pinia)
})
```

<a id="testing-components"></a>

## 测试组件

Install `@pinia/testing`:

```bash
npm i -D @pinia/testing
```

Use `createTestingPinia()`:

```ts
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { useSomeStore } from '@/stores/myStore'

const wrapper = mount(Counter, {
  global: {
    plugins: [createTestingPinia()],
  },
})

const store = useSomeStore()

// Manipulate state directly
store.name = 'new name'
store.$patch({ name: 'new name' })

// Actions are stubbed by default
store.someAction()
expect(store.someAction).toHaveBeenCalledTimes(1)
```

<a id="initial-state"></a>

## 初始状态

设定测试的初始状态 :

```ts
const wrapper = mount(Counter, {
  global: {
    plugins: [
      createTestingPinia({
        initialState: {
          counter: { n: 20 }, // Store name → initial state
        },
      }),
    ],
  },
})
```

<a id="action-stubbing"></a>

## 动作缓冲

<a id="stubbing-limitations-in-setup-stores"></a>

### 设置存储器中的 Stubing 限制

`stubActions` 只替换商店上的动作 。 **设置仓库**,通过关闭函数引用调用另一个动作的动作会绕过树根:

```js
export const useCounterStore = defineStore('counter', () => {
  function increment() { /* ... */ }

  function incrementTwice() {
    increment() // ❌ closed-over reference — stub never used
    increment()
  }

  return { increment, incrementTwice }
})
```

刺伤影响 `store.increment()` 但不是内部通话 `incrementTwice()`. **期权店没有这个问题** — internal `this.increment()` 电话通过商店的插座,然后打到树枝。

为了在Setup商店中进行内部呼叫, 经由商店( 仅为了测试而过度杀伤 ) : 选择测试真正的执行 :

```js
function incrementTwice() {
  const store = useCounterStore()
  store.increment() // ✅ goes through the store, uses the stub
  store.increment()
}
```

<a id="execute-real-actions"></a>

### 执行真实动作

```ts
createTestingPinia({ stubActions: false })
```

<a id="selective-stubbing"></a>

### 有选择的 Stubing 语句

```ts
// Only stub specific actions
createTestingPinia({
  stubActions: ['increment', 'reset'],
})

// Or use a function
createTestingPinia({
  stubActions: (actionName, store) => {
    if (actionName.startsWith('set')) return true
    return false
  },
})
```

<a id="mock-action-return-values"></a>

### 模拟动作返回值

```ts
import type { Mock } from 'vitest'

// After getting store
store.someAction.mockResolvedValue('mocked value')
```

<a id="mocking-getters"></a>

## 嘲笑盖特斯

在测试中, 获取器可以写入 :

```ts
const pinia = createTestingPinia()
const counter = useCounterStore(pinia)

counter.double = 3 // Override computed value

// Reset to default behavior
counter.double = undefined
counter.double // Now computed normally
```

<a id="custom-spy-function"></a>

## 自定义间谍函数

如果未使用 Jest/Vitest 带有全局 :

```ts
import { vi } from 'vitest'

createTestingPinia({
  createSpy: vi.fn,
})
```

与西农曰:

```ts
import sinon from 'sinon'

createTestingPinia({
  createSpy: sinon.spy,
})
```

<a id="pinia-plugins-in-tests"></a>

## 测试中的 Pinia 插件

传递插件到 `createTestingPinia()`:

```ts
import { somePlugin } from '../src/stores/plugin'

createTestingPinia({
  stubActions: false,
  plugins: [somePlugin],
})
```

**别用** `testingPinia.use(MyPlugin)` - 通过选项中的插件。

<a id="type-safe-mocked-store"></a>

## 安全存储类型

```ts
import type { Mock } from 'vitest'
import type { Store, StoreDefinition } from 'pinia'

function mockedStore<TStoreDef extends () => unknown>(
  useStore: TStoreDef
): TStoreDef extends StoreDefinition<infer Id, infer State, infer Getters, infer Actions>
  ? Store<Id, State, Record<string, never>, {
      [K in keyof Actions]: Actions[K] extends (...args: any[]) => any
        ? Mock<Actions[K]>
        : Actions[K]
    }>
  : ReturnType<TStoreDef> {
  return useStore() as any
}

// Usage
const store = mockedStore(useSomeStore)
store.someAction.mockResolvedValue('value') // Typed!
```

<a id="e2e-tests"></a>

## 端到端测试

不需要特殊处理 - Pinia正常工作.

<!--
来源参考：
- https://pinia.vuejs.org/cookbook/testing.html
-->
