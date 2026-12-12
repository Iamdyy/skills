---
name: vite-features
description: "Vite 特定导入模式和运行时间特性"
---

<a id="vite-features"></a>

# 虚拟特性

> Vite 8: TS/JSX 变换运行 **Oxc** (`oxc` 选项,不 `esbuild`),解析预捆绑在 **Rolldown**,以及 CSS 微调在 **Lightning CSS** 默认情况下。 `esbuild`/`rollupOptions` 仍然作为堕落的化名发挥作用.

<a id="glob-import"></a>

## Glob 导入

导入匹配模式的多个模块 :

```ts
const modules = import.meta.glob('./dir/*.ts')
// { './dir/foo.ts': () => import('./dir/foo.ts'), ... }

for (const path in modules) {
  modules[path]().then((mod) => {
    console.log(path, mod)
  })
}
```

<a id="eager-loading"></a>

### Eager 装入

```ts
const modules = import.meta.glob('./dir/*.ts', { eager: true })
// Modules loaded immediately, no dynamic import
```

<a id="named-imports"></a>

### 命名的导入

```ts
const modules = import.meta.glob('./dir/*.ts', { import: 'setup' })
// Only imports the 'setup' export from each module

const defaults = import.meta.glob('./dir/*.ts', { import: 'default', eager: true })
```

<a id="multiple-patterns"></a>

### 多种图案

```ts
const modules = import.meta.glob(['./dir/*.ts', './another/*.ts'])
```

<a id="negative-patterns"></a>

### 负图案

```ts
const modules = import.meta.glob(['./dir/*.ts', '!**/ignored.ts'])
```

<a id="custom-queries"></a>

### 自定义查询

```ts
const svgRaw = import.meta.glob('./icons/*.svg', { query: '?raw', import: 'default' })
const svgUrls = import.meta.glob('./icons/*.svg', { query: '?url', import: 'default' })
```

<a id="case-insensitive-matching-vite-8"></a>

### 大小写不敏感匹配( Vite 8)

```ts
// matches Module.js, module.js, MODULE.js
const modules = import.meta.glob('./dir/module*.js', { caseSensitive: false })
```

<a id="asset-import-queries"></a>

## 资产导入查询

<a id="url-import"></a>

### 通过 URL 导入

```ts
import imgUrl from './img.png'
// Returns resolved URL: '/src/img.png' (dev) or '/assets/img.2d8efhg.png' (build)
```

<a id="explicit-url"></a>

### 显式 URL

```ts
import workletUrl from './worklet.js?url'
```

<a id="raw-string"></a>

### 原始字符串

```ts
import shaderCode from './shader.glsl?raw'
```

<a id="inlineno-inline"></a>

### 内联与非内联

```ts
import inlined from './small.png?inline'    // Force base64 inline
import notInlined from './large.png?no-inline'  // Force separate file
```

<a id="web-workers"></a>

### 网络工人

```ts
import Worker from './worker.ts?worker'
const worker = new Worker()

// Or inline:
import InlineWorker from './worker.ts?worker&inline'
```

使用构造器的首选模式 :

```ts
const worker = new Worker(new URL('./worker.ts', import.meta.url), {
  type: 'module',
})
```

<a id="environment-variables"></a>

## 环境变量

<a id="built-in-constants"></a>

### 内置常数

```ts
import.meta.env.MODE      // 'development' | 'production' | custom
import.meta.env.BASE_URL  // Base URL from config
import.meta.env.PROD      // true in production
import.meta.env.DEV       // true in development
import.meta.env.SSR       // true when running in server
```

<a id="custom-variables"></a>

### 自定义变量

Only `VITE_` 接触客户端的前缀 vars :

```
# .env
VITE_API_URL=https://api.example.com
DB_PASSWORD=secret  # NOT exposed to client
```

```ts
console.log(import.meta.env.VITE_API_URL) // works
console.log(import.meta.env.DB_PASSWORD)  // undefined
```

<a id="mode-specific-files"></a>

### 模式特定文件

```
.env                # always loaded
.env.local          # always loaded, gitignored
.env.[mode]         # only in specified mode
.env.[mode].local   # only in specified mode, gitignored
```

<a id="typescript-support"></a>

### 类型脚本支持

```ts
// vite-env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

<a id="html-replacement"></a>

### HTML 替换

```html
<p>Running in %MODE%</p>
<script>window.API = "%VITE_API_URL%"</script>
```

<a id="css-modules"></a>

## CSS 模块

Any `.module.css` 文件已作为 CSS 模块 :

```ts
import styles from './component.module.css'
element.className = styles.button
```

With camelCase 转换 :

```ts
// .my-class -> myClass (if css.modules.localsConvention configured)
import { myClass } from './component.module.css'
```

<a id="json-import"></a>

## 导入 JSON

```ts
import pkg from './package.json'
import { version } from './package.json'  // Named import with tree-shaking
```

## HMR API

```ts
if (import.meta.hot) {
  import.meta.hot.accept((newModule) => {
    // Handle update
  })
  
  import.meta.hot.dispose((data) => {
    // Cleanup before module is replaced
  })
  
  import.meta.hot.invalidate()  // Force full reload
}
```

## WebAssembly

<a id="esm-integration-vite-8"></a>

### ESM 一体化(第8版)

Import a `.wasm` 直接文件 – Vite 即时处理并重新曝光其名下的导出 ESM  导出 。 行为作为同步模块( 需要顶级) `await`):

```js
import { add } from './add.wasm'
console.log(add(1, 2)) // 3
```

For TS 支持,启用 `allowArbitraryExtensions` 添加 `add.d.wasm.ts`. SSR 赖以建立 `node:fs`,因此这只在节点兼容的运行时间中工作.

<a id="manual-initialization"></a>

### 手动初始化

```js
import init from './example.wasm?init'
const instance = await init({ imports: { /* ... */ } })
instance.exports.test()
```

<a id="chunk-import-map-optimization-vite-8-experimental"></a>

## Chunk 导入地图优化( Vite 8, 实验性)

Set `build.chunkImportMap: true` 以稳定键表示的参考块 ID  通过导入地图而不是散列 URL 。 防止串联缓存无效( 更新叶块不再使导入者无效 ) 。 `import.meta.resolve` 支持( 使用 `@vitejs/plugin-legacy` 用于旧浏览器).

<!--
来源参考：
- https://vite.dev/guide/features
- https://vite.dev/guide/env-and-mode
- https://vite.dev/guide/assets
- https://vite.dev/guide/api-hmr
-->
