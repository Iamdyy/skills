---
name: stores
description: "界定比尼亚的商店、状态、获取器和行动"
---

<a id="pinia-stores"></a>

# Pinia 存储器

使用 `defineStore()` 每个商店有三个核心概念: **state**, **getters**, and **actions**.

<a id="defining-stores"></a>

## 定义存储

<a id="option-stores"></a>

### 选项存储

类似于 Vue 选项 API:

```ts
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', {
  state: () => ({
    count: 0,
    name: 'Eduardo',
  }),
  getters: {
    doubleCount: (state) => state.count * 2,
  },
  actions: {
    increment() {
      this.count++
    },
  },
})
```

考虑一下 `state` as `data`, `getters` as `computed`, and `actions` as `methods`.

<a id="setup-stores-recommended"></a>

### 设置存储( 建议)

组成 API 语法 - 更加灵活和有力:

```ts
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const name = ref('Eduardo')
  const doubleCount = computed(() => count.value * 2)

  function increment() {
    count.value++
  }

  return { count, name, doubleCount, increment }
})
```

在设置存储器中 : `ref()` → state, `computed()` → getters, `function()` → actions.

**Important:** 你必须归还所有的国有财产 皮妮娅才能追踪到它们

<a id="using-stores"></a>

### 使用存储

```vue
<script setup>
import { useCounterStore } from '@/stores/counter'

const store = useCounterStore()
// Access: store.count, store.doubleCount, store.increment()
</script>
```

<a id="destructuring-with-storetorefs"></a>

### 调整结构 storeToRefs

```vue
<script setup>
import { storeToRefs } from 'pinia'
import { useCounterStore } from '@/stores/counter'

const store = useCounterStore()

// ❌ Breaks reactivity
const { name, doubleCount } = store

// ✅ Preserves reactivity for state/getters
const { name, doubleCount } = storeToRefs(store)

// ✅ Actions can be destructured directly
const { increment } = store
</script>
```

---

<a id="state"></a>

## 状态

状态被定义为返回初始状态的函数.

### TypeScript

类型推论自动生效。 对于复杂类型:

```ts
interface UserInfo {
  name: string
  age: number
}

export const useUserStore = defineStore('user', {
  state: () => ({
    userList: [] as UserInfo[],
    user: null as UserInfo | null,
  }),
})
```

或为返回类型使用接口 :

```ts
interface State {
  userList: UserInfo[]
  user: UserInfo | null
}

export const useUserStore = defineStore('user', {
  state: (): State => ({
    userList: [],
    user: null,
  }),
})
```

<a id="accessing-and-modifying"></a>

### 访问和修改

```ts
const store = useStore()
store.count++
```

```vue
<input v-model="store.count" type="number" />
```

<a id="mutating-with-patch"></a>

### 与 $patch 变化

一次应用多个更改 :

```ts
// Object syntax
store.$patch({
  count: store.count + 1,
  name: 'DIO',
})

// Function syntax (for complex mutations)
store.$patch((state) => {
  state.items.push({ name: 'shoes', quantity: 1 })
  state.hasChanged = true
})
```

<a id="resetting-state"></a>

### 重设状态

选项存储器已内置 `$reset()`。对于设置存储器,请执行您自己的:

```ts
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)

  function $reset() {
    count.value = 0
  }

  return { count, $reset }
})
```

<a id="subscribing-to-state-changes"></a>

### 签署国家更改

```ts
cartStore.$subscribe((mutation, state) => {
  mutation.type // 'direct' | 'patch object' | 'patch function'
  mutation.storeId // 'cart'
  mutation.payload // patch object (only for 'patch object')

  localStorage.setItem('cart', JSON.stringify(state))
})

// Options
cartStore.$subscribe(callback, { flush: 'sync' }) // Immediate
cartStore.$subscribe(callback, { detached: true }) // Keep after unmount
```

**`flush: 'sync'` caveats:** 它运行在 * 每一个* 状态变化而不是批量后调回, 因此如果调回重或经常调回状态, 它会损害性能 。 在一个特殊情况下, 调回状态对正确性也很重要 : a **direct** mutation (e.g. `store.count++`) 紧接着一个 `$patch()` 在同一勾选框中不会自动触发非同步订阅——使用 `flush: 'sync'` 如果必须通知您任何这种突变。

---

<a id="getters"></a>

## 派生状态

计数器是计算值,相当于Vue的 `computed()`.

<a id="basic-getters"></a>

### 基本获取器

```ts
getters: {
  doubleCount: (state) => state.count * 2,
}
```

<a id="accessing-other-getters"></a>

### 访问其他获取器

Use `this` 带有明确的返回类型 :

```ts
getters: {
  doubleCount: (state) => state.count * 2,
  doublePlusOne(): number {
    return this.doubleCount + 1
  },
},
```

<a id="getters-with-arguments"></a>

### 有参数的获取器

返回一个函数( 注: 丢失缓存) :

```ts
getters: {
  getUserById: (state) => {
    return (userId: string) => state.users.find((user) => user.id === userId)
  },
},
```

参数化获取器中的缓存 :

```ts
getters: {
  getActiveUserById(state) {
    const activeUsers = state.users.filter((user) => user.active)
    return (userId: string) => activeUsers.find((user) => user.id === userId)
  },
},
```

<a id="accessing-other-stores-in-getters"></a>

### 访问 Getters 中的其他存储

```ts
import { useOtherStore } from './other-store'

getters: {
  combined(state) {
    const otherStore = useOtherStore()
    return state.localData + otherStore.data
  },
},
```

---

<a id="actions"></a>

## 操作

动作是商业逻辑的方法,与获得者不同,它们可以同步.

<a id="defining-actions"></a>

### 定义动作

```ts
actions: {
  increment() {
    this.count++
  },
  randomizeCounter() {
    this.count = Math.round(100 * Math.random())
  },
},
```

<a id="async-actions"></a>

### 同步动作

```ts
actions: {
  async registerUser(login: string, password: string) {
    try {
      this.userData = await api.post({ login, password })
    } catch (error) {
      return error
    }
  },
},
```

<a id="accessing-other-stores-in-actions"></a>

### 在行动中访问其他存储

```ts
import { useAuthStore } from './auth-store'

actions: {
  async fetchUserPreferences() {
    const auth = useAuthStore()
    if (auth.isAuthenticated) {
      this.preferences = await fetchPreferences()
    }
  },
},
```

**SSR:** 呼叫所有电话 `useStore()` 在任何时间之前 `await`:

```ts
async orderCart() {
  // ✅ Call stores before await
  const user = useUserStore()

  await apiOrderCart(user.token, this.items)
  // ❌ Don't call useStore() after await in SSR
}
```

<a id="subscribing-to-actions"></a>

### 订阅动作

```ts
const unsubscribe = someStore.$onAction(
  ({ name, store, args, after, onError }) => {
    const startTime = Date.now()
    console.log(`Start "${name}" with params [${args.join(', ')}]`)

    after((result) => {
      console.log(`Finished "${name}" after ${Date.now() - startTime}ms`)
    })

    onError((error) => {
      console.warn(`Failed "${name}": ${error}`)
    })
  }
)

unsubscribe() // Cleanup
```

在组件卸载后保持订阅 :

```ts
someStore.$onAction(callback, true)
```

---

<a id="options-api-helpers"></a>

## 选项 API Helpers

```ts
import { mapState, mapWritableState, mapActions } from 'pinia'
import { useCounterStore } from '../stores/counter'

export default {
  computed: {
    // Readonly state/getters
    ...mapState(useCounterStore, ['count', 'doubleCount']),
    // Writable state
    ...mapWritableState(useCounterStore, ['count']),
  },
  methods: {
    ...mapActions(useCounterStore, ['increment']),
  },
}
```

---

<a id="accessing-global-providers-in-setup-stores"></a>

## 在设置仓库中访问全球供应商

```ts
import { inject } from 'vue'
import { useRoute } from 'vue-router'
import { defineStore } from 'pinia'

export const useSearchFilters = defineStore('search-filters', () => {
  const route = useRoute()
  const appProvided = inject('appProvided')

  // Don't return these - access them directly in components
  return { /* ... */ }
})
```

<!--
来源参考：
- https://pinia.vuejs.org/core-concepts/
- https://pinia.vuejs.org/core-concepts/state.html
- https://pinia.vuejs.org/core-concepts/getters.html
- https://pinia.vuejs.org/core-concepts/actions.html
-->
