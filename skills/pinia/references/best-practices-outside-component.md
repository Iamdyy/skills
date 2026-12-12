---
name: using-stores-outside-components
description: "在导航守护器、插件和其他非组件上下文中正确使用存储"
---

<a id="using-stores-outside-components"></a>

# 使用外部组件存储

仓库需要的 `pinia` 实例,它自动注入组件。外部组件,您可能需要手动提供。

<a id="single-page-applications"></a>

## 单页应用程序

电话店 **after** 已安装 pinia :

```ts
import { useUserStore } from '@/stores/user'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'

// ❌ Fails - pinia not created yet
const userStore = useUserStore()

const pinia = createPinia()
const app = createApp(App)
app.use(pinia)

// ✅ Works - pinia is active
const userStore = useUserStore()
```

<a id="navigation-guards"></a>

## 导航警卫

**Wrong:** 在模块级别调用

```ts
import { createRouter } from 'vue-router'
const router = createRouter({ /* ... */ })

// ❌ May fail depending on import order
const store = useUserStore()

router.beforeEach((to) => {
  if (store.isLoggedIn) { /* ... */ }
})
```

**Correct:** 通知警卫

```ts
router.beforeEach((to) => {
  // ✅ Called after pinia is installed
  const store = useUserStore()

  if (to.meta.requiresAuth && !store.isLoggedIn) {
    return '/login'
  }
})
```

<a id="ssr-applications"></a>

## SSR 应用

总是通过 `pinia` 实例到 `useStore()`:

```ts
const pinia = createPinia()
const app = createApp(App)
app.use(router)
app.use(pinia)

router.beforeEach((to) => {
  // ✅ Pass pinia instance
  const main = useMainStore(pinia)

  if (to.meta.requiresAuth && !main.isLoggedIn) {
    return '/login'
  }
})
```

## serverPrefetch()

通过 Pinia 访问 `this.$pinia`:

```ts
export default {
  serverPrefetch() {
    const store = useStore(this.$pinia)
    return store.fetchData()
  },
}
```

## onServerPrefetch()

正常工作时间: `<script setup>`:

```vue
<script setup>
const store = useStore()

onServerPrefetch(async () => {
  // ✅ Just works
  await store.fetchData()
})
</script>
```

<a id="key-takeaway"></a>

## 钥匙外卖

Defer `useStore()` 调用在 pinia 安装后运行的函数,而不是调用模块范围。

<!--
来源参考：
- https://pinia.vuejs.org/core-concepts/outside-component-usage.html
-->
