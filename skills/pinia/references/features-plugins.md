---
name: plugins
description: "以自定义属性、方法和行为扩展存储"
---

<a id="plugins"></a>

# 插件

插件将所有有自定义属性、方法或行为的存储扩展 。

<a id="basic-plugin"></a>

## 基本插件

```ts
import { createPinia } from 'pinia'

function SecretPiniaPlugin() {
  return { secret: 'the cake is a lie' }
}

const pinia = createPinia()
pinia.use(SecretPiniaPlugin)

// In any store
const store = useStore()
store.secret // 'the cake is a lie'
```

<a id="plugin-context"></a>

## 插件上下文

插件接收上下文对象 :

```ts
import { PiniaPluginContext } from 'pinia'

export function myPiniaPlugin(context: PiniaPluginContext) {
  context.pinia   // pinia instance
  context.app     // Vue app instance
  context.store   // store being augmented
  context.options // store definition options
}
```

<a id="adding-properties"></a>

## 添加属性

返回要添加属性的对象( 跟踪在 devtools 中) :

```ts
pinia.use(() => ({ hello: 'world' }))
```

或直接设置在商店中 :

```ts
pinia.use(({ store }) => {
  store.hello = 'world'
  // For devtools visibility in dev mode
  if (process.env.NODE_ENV === 'development') {
    store._customProperties.add('hello')
  }
})
```

<a id="adding-state"></a>

## 添加状态

添加到两者 `store` and `store.$state` for SSR/devtools:

```ts
import { toRef, ref } from 'vue'

pinia.use(({ store }) => {
  // guard against overriding an existing value (important for SSR)
  if (!Object.hasOwn(store.$state, 'hasError')) {
    const hasError = ref(false)
    store.$state.hasError = hasError
  }
  store.hasError = toRef(store.$state, 'hasError')
})
```

<a id="adding-external-properties"></a>

## 添加外部属性

环绕非反应对象 `markRaw()`:

```ts
import { markRaw } from 'vue'
import { router } from './router'

pinia.use(({ store }) => {
  store.router = markRaw(router)
})
```

<a id="custom-store-options"></a>

## 自定义存储选项

定义插件所消耗的自定义选项 :

```ts
// Store definition
defineStore('search', {
  actions: {
    searchContacts() { /* ... */ },
  },
  debounce: {
    searchContacts: 300,
  },
})

// Plugin reads custom option
import debounce from 'lodash/debounce'

pinia.use(({ options, store }) => {
  if (options.debounce) {
    return Object.keys(options.debounce).reduce((acc, action) => {
      acc[action] = debounce(store[action], options.debounce[action])
      return acc
    }, {})
  }
})
```

对于设置存储器, 通过选项作为第三个参数 :

```ts
defineStore(
  'search',
  () => { /* ... */ },
  {
    debounce: { searchContacts: 300 },
  }
)
```

<a id="typescript-augmentation"></a>

## 类型脚本增强

<a id="custom-properties"></a>

### 自定义属性

```ts
import 'pinia'
import type { Router } from 'vue-router'

declare module 'pinia' {
  export interface PiniaCustomProperties {
    router: Router
    hello: string
  }
}
```

<a id="custom-state"></a>

### 自定义国

```ts
declare module 'pinia' {
  export interface PiniaCustomStateProperties<S> {
    hasError: boolean
  }
}
```

<a id="custom-options"></a>

### 自定义选项

```ts
declare module 'pinia' {
  export interface DefineStoreOptionsBase<S, Store> {
    debounce?: Partial<Record<keyof StoreActions<Store>, number>>
  }
}
```

<a id="subscribe-in-plugins"></a>

## 在插件中订阅

```ts
pinia.use(({ store }) => {
  store.$subscribe(() => {
    // React to state changes
  })
  store.$onAction(() => {
    // React to actions
  })
})
```

<a id="nuxt-plugin"></a>

## Nuxt 插件

创建 Nuxt 插件以添加 Pinia 插件 :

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
- https://pinia.vuejs.org/core-concepts/plugins.html
-->
