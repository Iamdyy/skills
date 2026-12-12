---
name: server-side-rendering
description: "SSR 设置、州水合和避免相互请求的州污染"
---

<a id="server-side-rendering-ssr"></a>

# 服务器侧渲染( R)SSR)

皮尼亚与 SSR  当商店在顶端被调用时 `setup`,获得者,或动作。

> **用Nuxt吗?** 见 [纳克斯特语融合](advanced-nuxt.md) instead.

<a id="basic-usage"></a>

## 基本用途

```vue
<script setup>
// ✅ Works - pinia knows the app context in setup
const main = useMainStore()
</script>
```

<a id="using-store-outside-setup"></a>

## 使用存储外部设置( )

传过去 `pinia` 实例明确:

```ts
const pinia = createPinia()
const app = createApp(App)
app.use(router)
app.use(pinia)

router.beforeEach((to) => {
  // ✅ Pass pinia for correct SSR context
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

工作通常为:

```vue
<script setup>
const store = useStore()

onServerPrefetch(async () => {
  await store.fetchData()
})
</script>
```

<a id="state-hydration"></a>

## 状态水分

服务器上的序列化状态和客户端上的水合物.

<a id="server-side"></a>

### 服务器侧

Use [减值](https://github.com/Rich-Harris/devalue) (单位:千美元) XSS- 安全序列化:

```ts
import devalue from 'devalue'
import { createPinia } from 'pinia'

const pinia = createPinia()
const app = createApp(App)
app.use(router)
app.use(pinia)

// After rendering, state is available
const serializedState = devalue(pinia.state.value)
// Inject into HTML as global variable
```

<a id="client-side"></a>

### 客户端

将水分先于任何 `useStore()` call:

```ts
const pinia = createPinia()
const app = createApp(App)
app.use(pinia)

// Hydrate from serialized state (e.g., from window.__pinia)
if (typeof window !== 'undefined') {
  pinia.state.value = JSON.parse(window.__pinia)
}
```

<a id="ssr-examples"></a>

## SSR 示例

- [Vitesse 模板](https://github.com/antfu/vitesse/blob/main/src/modules/pinia.ts)
- [阴道插座](https://vite-plugin-ssr.com/pinia)

<a id="key-points"></a>

## 要点

1. 调用函数内部的存储, 而非模块范围
2. Pass `pinia` 例如,使用外部组件存储时 SSR
3. 调用前先使用水合状态 `useStore()`
4. Use `devalue` 或类似安全序列化
5. 通过每个请求创建新鲜的pinia来避免交叉请求状态污染

<!--
来源参考：
- https://pinia.vuejs.org/ssr/
-->
