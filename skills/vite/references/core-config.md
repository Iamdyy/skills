---
name: vite-config
description: "使用 vite 的 Vite 配置模式 。config.ts"
---

<a id="vite-configuration"></a>

# 虚拟配置

<a id="basic-setup"></a>

## 基本设置

```ts
// vite.config.ts
import { defineConfig } from 'vite'

export default defineConfig({
  // config options
})
```

自动解析器 `vite.config.ts` 从工程根。支持 ES 模块语法,无论大小 `package.json` type.

<a id="conditional-config"></a>

## 有条件的配置

导出访问命令和模式的函数 :

```ts
export default defineConfig(({ command, mode, isSsrBuild, isPreview }) => {
  if (command === 'serve') {
    return { /* dev config */ }
  } else {
    return { /* build config */ }
  }
})
```

- `command`: `'serve'` 在那段时间里, `'build'` 用于生产
- `mode`: `'development'` or `'production'` (或习惯通过 `--mode`)

<a id="async-config"></a>

## Async 配置

```ts
export default defineConfig(async ({ command, mode }) => {
  const data = await fetchSomething()
  return { /* config */ }
})
```

<a id="using-environment-variables-in-config"></a>

## 使用配置中的环境变量

`.env` 文件已装入 **after** 配置分辨率。 使用 `loadEnv` 以配置方式访问它们 :

```ts
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Load env files from cwd, include all vars (empty prefix)
  const env = loadEnv(mode, process.cwd(), '')
  
  return {
    define: {
      __APP_ENV__: JSON.stringify(env.APP_ENV),
    },
    server: {
      port: env.APP_PORT ? Number(env.APP_PORT) : 5173,
    },
  }
})
```

<a id="key-config-options"></a>

## 密钥配置选项

<a id="input-top-level-vite-8"></a>

### 输入(顶级,Vite 8)

在顶层宣布一次入境点。 `build.rolldownOptions.input`, `build.lib.entry`, `build.ssr` (when `true`), and `optimizeDeps.entries`。当应用程序没有时有用 `index.html` entry.

```ts
export default defineConfig({
  input: 'src/main.ts',
  // or multi-page: { main: 'index.html', nested: 'nested/index.html' }
})
```

<a id="resolvealias"></a>

### 决议,别有用心

```ts
export default defineConfig({
  resolve: {
    alias: {
      '@': '/src',
      '~': '/src',
    },
  },
})
```

数组表单 `customResolver` 在 Vite 8 中被删除 – 使用自定义插件, 并带有一个 `resolveId` 钩子和 `enforce: 'pre'` instead.

<a id="define-global-constants"></a>

### 定义( 全球常数)

```ts
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify('1.0.0'),
    __API_URL__: 'window.__backend_api_url',
  },
})
```

数值必须是: JSON- 连续或单一的标识符。 `JSON.stringify`.

<a id="plugins"></a>

### 插件

```ts
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
})
```

插件阵列被平整; falsy 值被忽略 。

<a id="serverproxy"></a>

### 服务器. 代理服务器

```ts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
```

<a id="buildtarget"></a>

### 构建。目标

默认值 `'baseline-widely-available'` → `['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4']` (Vite 8, Basic Basic Basinary,截至2026-01-01). 自定义:

```ts
export default defineConfig({
  build: {
    target: 'esnext', // or 'es2020', ['chrome90', 'firefox88']
  },
})
```

来设定 dev/transform 目标,使用 `oxc.target` (replaces `esbuild.target`); `build.target` 以构建为优先。

<a id="tsconfig-vite-8"></a>

### tsconfig( Vite 8) 图像

强制一个特定的 tsconfig 而不是 Vite 的每个文件的发现 。 失败的 — 倾向于放置 。 `tsconfig.json` 关闭它配置和使用的文件 TS `references`.

```ts
export default defineConfig({ tsconfig: './tsconfig.app.json' })
```

<a id="devtools-vite-8-experimental"></a>

### 脱衣舞(Vite 8,实验性)

Enable [虚拟 DevTools 软件](https://github.com/vitejs/devtools) 融合(需求) `@vitejs/devtools*` 软件包。无法从插件中设置 `config` hook.

```ts
export default defineConfig({ devtools: { apply: 'serve' } })
```

<a id="typescript-intellisense"></a>

## 类型脚本插图

说得简单 JS 配置文件 :

```js
/** @type {import('vite').UserConfig} */
export default {
  // ...
}
```

或使用( E) `satisfies`:

```ts
import type { UserConfig } from 'vite'

export default {
  // ...
} satisfies UserConfig
```

<!--
来源参考：
- https://vite.dev/config/
- https://vite.dev/guide/
-->
