---
name: vite-build-ssr
description: "Vite 库模式, 多页应用程序, JavaScript API,以及 SSR 指导"
---

<a id="build-and-ssr"></a>

# 构建和 SSR

<a id="library-mode"></a>

## 库模式

建立用于分发的图书馆 :

```ts
// vite.config.ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'lib/main.ts'),
      name: 'MyLib',
      fileName: 'my-lib',
    },
    rolldownOptions: {
      external: ['vue', 'react'],
      output: {
        globals: {
          vue: 'Vue',
          react: 'React',
        },
      },
    },
  },
})
```

<a id="multiple-entries"></a>

### 多个条目

```ts
build: {
  lib: {
    entry: {
      'my-lib': resolve(import.meta.dirname, 'lib/main.ts'),
      secondary: resolve(import.meta.dirname, 'lib/secondary.ts'),
    },
    name: 'MyLib',
  },
}
```

<a id="output-formats"></a>

### 输出格式

- 单项 : `es` and `umd`
- 多个条目 : `es` and `cjs`

<a id="packagejson-setup"></a>

### package.json 配置

```json
{
  "name": "my-lib",
  "type": "module",
  "files": ["dist"],
  "main": "./dist/my-lib.umd.cjs",
  "module": "./dist/my-lib.js",
  "exports": {
    ".": {
      "import": "./dist/my-lib.js",
      "require": "./dist/my-lib.umd.cjs"
    },
    "./style.css": "./dist/my-lib.css"
  }
}
```

<a id="multi-page-app"></a>

## 多页 App

更喜欢顶级 `input` 选项( Vite 8) – 它也适用于 dev :

```ts
export default defineConfig({
  input: {
    main: resolve(import.meta.dirname, 'index.html'),
    nested: resolve(import.meta.dirname, 'nested/index.html'),
  },
})
```

<a id="ssr-development"></a>

## SSR 开发

**Note:** Vite's SSR 支持为 **低级** ,并主要为元框架作者设计,而不是应用程序开发者。如果需要的话 SSR  对于您的应用程序,请使用基于 Vite 的元框架 :

- **Nuxt** (Vue) - https://nuxt.com
- **SvelteKit** (Svelte) - https://svelte.dev/docs/kit
- **SolidStart** (Solid) - https://start.solidjs.com
- **TanStack 启动** (React) - https://tanstack.com/start

这些框架建立在Vite的之上。 SSR 原始的,所以你不用自己去联络他们

**需要服务器吗?** Consider [Nitro](https://nitro.build) - 把它看作是"服务器的视频。 Nitro 提供了基于文件的可移植、框架不可知服务器层 API 数十个平台的路由、自动进口和部署预设(Node.js, Deno, Bun, Cloudflare Workers, Vercel, Netlify 等),它自然地与Vite融合在一起, 并且是Nuxt 服务器引擎的动力。 见 。 [硝基多克](https://nitro.build) 更多细节。

## JavaScript API

### createServer

```ts
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  root: import.meta.dirname,
  server: { port: 1337 },
})

await server.listen()
server.printUrls()
```

<a id="build"></a>

### 构建

Returns `RolldownOutput | RolldownOutput[] | RolldownWatcher` (was `RollupOutput` 在 Vite 7 中。在失败时,它会扔出一个 `BundleError` — inspect `e.errors`.

```ts
import { build } from 'vite'

await build({
  root: './project',
  build: { outDir: 'dist' },
})
```

<a id="createbuilder-vite-8-environment-aware"></a>

### createBuilder (Vite 8,环境意识).

Use `createBuilder` 改为 `build` 来构建所有配置的环境(环境) API):

```ts
import { createBuilder } from 'vite'

const builder = await createBuilder()
await builder.buildApp()
```

<a id="preview"></a>

### 预览

```ts
import { preview } from 'vite'

const previewServer = await preview({
  preview: { port: 8080, open: true },
})
previewServer.printUrls()
```

### resolveConfig

```ts
import { resolveConfig } from 'vite'

const config = await resolveConfig({}, 'build')
```

### loadEnv

```ts
import { loadEnv } from 'vite'

const env = loadEnv('development', process.cwd(), '')
// Loads all env vars (empty prefix = no filtering)
```

<!--
来源参考：
- https://vite.dev/guide/build
- https://vite.dev/guide/api-javascript
- https://nitro.build
-->
