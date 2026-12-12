---
name: vite-environment-api
description: "Vite 6+ 环境 API 用于多个运行时间环境"
---

<a id="environment-api-vite-6"></a>

# 环境 API（Vite 6+）

环境 API 将传统环境之外的多种运行时间环境正规化 client/SSR 分页。

<a id="concept"></a>

## 概念

在Vite 6 之前 : 两个隐含的环境 (`client` and `ssr`).

Vite 6+: 配置所需的尽可能多的环境(浏览器,节点服务器,边缘服务器等).

<a id="basic-configuration"></a>

## 基本配置

For SPA/MPA,不作任何修改——选择适用于隐含的 `client` environment:

```ts
export default defineConfig({
  build: { sourcemap: false },
  optimizeDeps: { include: ['lib'] },
})
```

<a id="multiple-environments"></a>

## 多重环境

```ts
export default defineConfig({
  build: { sourcemap: false },  // Inherited by all environments
  optimizeDeps: { include: ['lib'] },  // Client only
  environments: {
    // SSR environment
    server: {},
    // Edge runtime environment
    edge: {
      resolve: { noExternal: true },
    },
  },
})
```

环境继承顶级配置 。 一些选项( 如 `optimizeDeps`)仅适用于 `client` 默认情况下。

<a id="environment-options"></a>

## 环境选项

```ts
interface EnvironmentOptions {
  define?: Record<string, any>
  resolve?: EnvironmentResolveOptions
  optimizeDeps: DepOptimizationOptions
  consumer?: 'client' | 'server'
  dev: DevOptions
  build: BuildOptions
}
```

<a id="custom-environment-instances"></a>

## 自定义环境实例

运行时提供者可以定义自定义环境 :

```ts
import { customEnvironment } from 'vite-environment-provider'

export default defineConfig({
  environments: {
    ssr: customEnvironment({
      build: { outDir: '/dist/ssr' },
    }),
  },
})
```

示例: Cloudflare 的 Vite 插件运行代码 `workerd` 开发期间的运行时间。

<a id="dev-environment-types"></a>

## Dev 环境类型

环境通过一个运行器运行模块。 存在两个 Dev 环境形状 :

- **`RunnableDevEnvironment`** - 评价联合国系统的模块。 **相同的运行时间** 作为 Vite 服务器, 因此它可以任意交换 JS 值在进程。它 `runner.import(url)` 是现代替换 `server.ssrLoadModule` (全额) HMR。默认为 `ssr` 和其他非客户的掩体。 `isRunnableDevEnvironment(env)`.

```ts
if (isRunnableDevEnvironment(server.environments.ssr)) {
  const mod = await server.environments.ssr.runner.import('/src/entry-server.ts')
}
```

- **`FetchableDevEnvironment`** - 仅通过下列途径进行交流: **Fetch API** (`Request`/`Response`),因此它适用于不能直接运行Vite的运行时间(如Cloudflare工人)。 `RunnableDevEnvironment` 运行时间。处理请求时使用 `handleRequest`; 通过 `env.dispatchFetch(new Request(url))`.

<a id="building-environments"></a>

## 建设环境

`vite build` / `vite build --ssr` 仍然仅建构 client/ssr 后对齐。设置 `builder` 选项(偶数) `{}`,这就是什么 `vite build --app` 是否)选择建楼 **all** environments.

```js [build.js]
import { createBuilder } from 'vite'

const builder = await createBuilder()      // build-time equivalent of createServer
await builder.buildApp()                    // build every configured environment
// await builder.build(builder.environments.ssr) // or one at a time
```

`createBuilder` 取代独立的 `build()` 环境意识构建。 `builder.buildApp` 配置选项或全局 `buildApp` 插件钩( 使用) `environment.isBuilt` 以跳过已创建的内存。

<a id="per-environment-plugins"></a>

## 每个环境插件

将插件限制在特定环境中 `applyToEnvironment`,或用 `configEnvironment` 钩钩( 设置默认值 ) `config`,因为 完整的巢穴列表 在那里是未知的:

```ts
{
  name: 'ssr-only',
  applyToEnvironment(env) { return env.name === 'ssr' },
}
```

<a id="backward-compatibility"></a>

## 向后兼容性

- `server.moduleGraph` 返回混合键 client/SSR 视图
- `ssrLoadModule` 还在工作
- Existing SSR 应用程序工作不变

<a id="when-to-use"></a>

## 何时使用

- **最终用户**: 通常不需要配置- 框架处理它
- **插件作者**: 用于环境意识转变
- **框架作者**: 为他们运行时间需要创建自定义环境

<a id="plugin-environment-access"></a>

## 插件环境访问

插件可以在钩子中访问环境 :

```ts
{
  name: 'env-aware',
  transform(code, id, options) {
    if (options?.ssr) {
      // SSR-specific transform
    }
  },
}
```

<!--
来源参考：
- https://vite.dev/guide/api-environment
- https://vite.dev/guide/api-environment-frameworks
- https://vite.dev/guide/api-environment-plugins
- https://vite.dev/guide/api-environment-runtimes
- https://vite.dev/blog/announcing-vite6
-->
