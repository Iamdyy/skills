---
name: hot-module-replacement
description: "Enable HMR 用于在开发过程中保存存储状态"
---

<a id="hot-module-replacement-hmr"></a>

# 热模块替换（HMR）

皮尼亚支持 HMR 以编辑存储而无需重新装入页面,保留现有状态。

<a id="setup"></a>

## 配置

在每个存储定义后添加此片段 :

```ts
import { defineStore, acceptHMRUpdate } from 'pinia'

export const useAuth = defineStore('auth', {
  // store options...
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuth, import.meta.hot))
}
```

<a id="setup-store-example"></a>

## 设置存储示例

```ts
import { defineStore, acceptHMRUpdate } from 'pinia'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const increment = () => count.value++
  return { count, increment }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useCounterStore, import.meta.hot))
}
```

<a id="bundler-support"></a>

## Bundler 支持软件

- **Vite:** 官方支持通过 `import.meta.hot`
- **Webpack:** Uses `import.meta.webpackHot`
- 执行 `import.meta.hot` 光谱应该有用

## Nuxt

With `@pinia/nuxt`, `acceptHMRUpdate` 自动导入,但您仍需要添加 HMR 手动剪辑 。

<a id="benefits"></a>

## 优点

- 在不丢失状态的情况下编辑存储逻辑
- Add/remove 状态、动作和苍蝇
- 更快的开发迭代

<!--
来源参考：
- https://pinia.vuejs.org/cookbook/hot-module-replacement.html
-->
