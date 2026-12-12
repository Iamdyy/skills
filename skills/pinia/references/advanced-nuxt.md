---
name: nuxt-integration
description: "使用 Pinia 与 Nuxt - 自动进口, SSR和最佳做法"
---

<a id="nuxt-integration"></a>

# 纳克斯特整合

Pinia与 Nuxt 合作无缝 3/4,处理 SSR,序列化,以及 XSS 自动保护。

<a id="installation"></a>

## 安装

```bash
npx nuxi@latest module add pinia
```

此两个都安装 `@pinia/nuxt` and `pinia`. If `pinia` 未安装,请手动添加 `@vue/devtools-api`,因为 Pinia v4 是一个 **所需同伴依赖关系** 用于devtools集成的: `npm i pinia @vue/devtools-api`.

> **npm 用户 :** 狦眔 `ERESOLVE unable to resolve dependency tree`,添加到 `package.json`:
> ```json
> "通鉴"曰:{"武"曰:"末. "
> ```

<a id="configuration"></a>

## 配置

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
})
```

<a id="auto-imports"></a>

## 自动导入

这些可以自动获取:
- `usePinia()` - 得到皮妮娅实例
- `defineStore()` - 定义仓库
- `storeToRefs()` - 提取反应应答
- `acceptHMRUpdate()` - HMR support

**所有存储在 `app/stores/` (Nuxt 4)或 (中文(简体) ). `stores/` 自动输入。**

<a id="custom-store-directories"></a>

### 自定义存储目录

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@pinia/nuxt'],
  pinia: {
    storesDirs: ['./stores/**', './custom-folder/stores/**'],
  },
})
```

<a id="fetching-data-in-pages"></a>

## 在页面中获取数据

Use `callOnce()` (单位:千美元) SSR- 方便数据采集:

```vue
<script setup>
const store = useStore()

// Run once, data persists across navigations
await callOnce('user', () => store.fetchUser())
</script>
```

<a id="refetch-on-navigation"></a>

### 导航上的反射

```vue
<script setup>
const store = useStore()

// Refetch on every navigation (like useFetch)
await callOnce('user', () => store.fetchUser(), { mode: 'navigation' })
</script>
```

<a id="using-stores-outside-components"></a>

## 使用外部组件存储

在导航卫兵,中间器械,或其他商店,通过 `pinia` instance:

```ts
// middleware/auth.ts
export default defineNuxtRouteMiddleware((to) => {
  const nuxtApp = useNuxtApp()
  const store = useStore(nuxtApp.$pinia)

  if (to.meta.requiresAuth && !store.isLoggedIn) {
    return navigateTo('/login')
  }
})
```

大部分时候,你不需要这个 只要在组件或其他有注射意识的场合使用商店。

<a id="pinia-plugins-with-nuxt"></a>

## 带有 Nuxt 的 Pinia 插件

创建 Nuxt 插件 :

```ts
// plugins/myPiniaPlugin.ts
import { PiniaPluginContext } from 'pinia'

function MyPiniaPlugin({ store }: PiniaPluginContext) {
  store.$subscribe((mutation) => {
    console.log(`[🍍 ${mutation.storeId}]: ${mutation.type}`)
  })
  return { creationTime: new Date() }
}

export default defineNuxtPlugin(({ $pinia }) => {
  $pinia.use(MyPiniaPlugin)
})
```

<!--
来源参考：
- https://pinia.vuejs.org/ssr/nuxt.html
-->
