---
name: composing-stores
description: "存储到存储通信并避免循环依赖"
---

<a id="composing-stores"></a>

# 编译存储器

存储器可以互相使用,用于共享状态和逻辑.

<a id="rule-avoid-circular-dependencies"></a>

## 规则:避免循环依赖

两家商店在设置时无法直接读取对方的状态:

```ts
// ❌ Infinite loop
const useX = defineStore('x', () => {
  const y = useY()
  y.name // Don't read here!
  return { name: ref('X') }
})

const useY = defineStore('y', () => {
  const x = useX()
  x.name // Don't read here!
  return { name: ref('Y') }
})
```

**Solution:** 以获取器、计算或动作读取 :

```ts
const useX = defineStore('x', () => {
  const y = useY()

  // ✅ Read in computed/actions
  function doSomething() {
    const yName = y.name
  }

  return { name: ref('X'), doSomething }
})
```

<a id="setup-stores-use-store-at-top"></a>

## 设置存储器: 在顶端使用存储器

```ts
import { defineStore } from 'pinia'
import { useUserStore } from './user'

export const useCartStore = defineStore('cart', () => {
  const user = useUserStore()
  const list = ref([])

  const summary = computed(() => {
    return `Hi ${user.name}, you have ${list.value.length} items`
  })

  function purchase() {
    return apiPurchase(user.id, list.value)
  }

  return { list, summary, purchase }
})
```

<a id="shared-getters"></a>

## 共享计数器

Call `useStore()` 内在获取器 :

```ts
import { useUserStore } from './user'

export const useCartStore = defineStore('cart', {
  getters: {
    summary(state) {
      const user = useUserStore()
      return `Hi ${user.name}, you have ${state.list.length} items`
    },
  },
})
```

<a id="shared-actions"></a>

## 共享行动

Call `useStore()` 在动作中 :

```ts
import { useUserStore } from './user'
import { apiOrderCart } from './api'

export const useCartStore = defineStore('cart', {
  actions: {
    async orderCart() {
      const user = useUserStore()

      try {
        await apiOrderCart(user.token, this.items)
        this.emptyCart()
      } catch (err) {
        displayError(err)
      }
    },
  },
})
```

<a id="ssr-call-stores-before-await"></a>

## SSR: 等待前呼叫存储器

在同步动作中, 在任何商店之前拨打所有商店 `await`:

```ts
actions: {
  async orderCart() {
    // ✅ All useStore() calls before await
    const user = useUserStore()
    const analytics = useAnalyticsStore()

    try {
      await apiOrderCart(user.token, this.items)
      // ❌ Don't call useStore() after await (SSR issue)
      // const otherStore = useOtherStore()
    } catch (err) {
      displayError(err)
    }
  },
}
```

这确保了正确使用 Pinia 实例的时间 SSR.

<!--
来源参考：
- https://pinia.vuejs.org/cookbook/composing-stores.html
-->
