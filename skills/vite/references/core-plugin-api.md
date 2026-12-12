---
name: vite-plugin-api
description: "使用 Vite 特定钩子编写 Vite 插件"
---

<a id="vite-plugin-api"></a>

# 虚拟插件 API

Vite插件将Rolldown的插件接口与Vite特定钩子延伸.

<a id="basic-structure"></a>

## 基本结构

```ts
function myPlugin(): Plugin {
  return {
    name: 'my-plugin',
    // hooks...
  }
}
```

<a id="vite-specific-hooks"></a>

## 紫色特定钩子

<a id="config"></a>

### 配置

在解析前修改配置 :

```ts
const plugin = () => ({
  name: 'add-alias',
  config: () => ({
    resolve: {
      alias: { foo: 'bar' },
    },
  }),
})
```

### configResolved

访问最后解析的配置 :

```ts
const plugin = () => {
  let config: ResolvedConfig
  return {
    name: 'read-config',
    configResolved(resolvedConfig) {
      config = resolvedConfig
    },
    transform(code, id) {
      if (config.command === 'serve') { /* dev */ }
    },
  }
}
```

### configureServer

将自定义的中间软件添加到 dev 服务器 :

```ts
const plugin = () => ({
  name: 'custom-middleware',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      // handle request
      next()
    })
  },
})
```

返回要运行的函数 **after** 内部中间器件 :

```ts
configureServer(server) {
  return () => {
    server.middlewares.use((req, res, next) => {
      // runs after Vite's middlewares
    })
  }
}
```

### transformIndexHtml

Transform HTML 条目文件 :

```ts
const plugin = () => ({
  name: 'html-transform',
  transformIndexHtml(html) {
    return html.replace(/<title>(.*?)<\/title>/, '<title>New Title</title>')
  },
})
```

输入标记 :

```ts
transformIndexHtml() {
  return [
    { tag: 'script', attrs: { src: '/inject.js' }, injectTo: 'body' },
  ]
}
```

### handleHotUpdate

Custom HMR 处理 :

```ts
handleHotUpdate({ server, modules, timestamp }) {
  server.ws.send({ type: 'custom', event: 'special-update', data: {} })
  return [] // empty = skip default HMR
}
```

<a id="virtual-modules"></a>

## 虚拟模块

不在磁盘上保存文件的虚拟内容 :

```ts
const plugin = () => {
  const virtualModuleId = 'virtual:my-module'
  const resolvedId = '\0' + virtualModuleId

  return {
    name: 'virtual-module',
    resolveId(id) {
      if (id === virtualModuleId) return resolvedId
    },
    load(id) {
      if (id === resolvedId) {
        return `export const msg = "from virtual module"`
      }
    },
  }
}
```

Usage:

```ts
import { msg } from 'virtual:my-module'
```

公约:使用前缀的用户界面路径 `virtual:`,前缀解析 ID 与 `\0`.

<a id="plugin-ordering"></a>

## 插件顺序

Use `enforce` 以控制执行命令 :

```ts
{
  name: 'pre-plugin',
  enforce: 'pre',  // runs before core plugins
}

{
  name: 'post-plugin',
  enforce: 'post', // runs after build plugins
}
```

顺序:别名___ `enforce: 'pre'` * 核心 用户(无执行) * 建设 + `enforce: 'post'` • 建设后

<a id="conditional-application"></a>

## 有条件的应用

```ts
{
  name: 'build-only',
  apply: 'build',  // or 'serve'
}

// Function form:
{
  apply(config, { command }) {
    return command === 'build' && !config.build.ssr
  }
}
```

<a id="rolldown-hooks-dev--build"></a>

## 滚动钩(Dev + 建造)

这些来自滚落,是 **每个环境** (`this.environment` available):

- `resolveId(id, importer)` - 解析导入路径
- `load(id)` - 装入模块内容
- `transform(code, id)` - 变形模块代码

```ts
transform(code, id) {
  if (id.endsWith('.custom')) {
    return { code: compile(code), map: null }
  }
}
```

<a id="hook-filters-vite-8"></a>

### 钩式过滤器( Vite 8)

优先选择对象形式 `filter` + `handler` for `transform`/`resolveId`/`load` ——过滤运行在Rust,避免 JS 调用每个模块 :

```ts
import { exactRegex } from '@rolldown/pluginutils' // also from 'rolldown/filter'

const plugin = () => ({
  name: 'transform-file',
  transform: {
    filter: { id: /\.custom$/ },
    handler(code, id) {
      return { code: compile(code), map: null }
    },
  },
})
```

`@rolldown/pluginutils` 导出帮助者喜欢 `exactRegex` and `prefixRegex`.

<a id="per-environment-vs-global-hooks-vite-8"></a>

## 环境与全球虎克(第8种)

- **Global** (称为一次,没有) `this.environment`): `config`, `configResolved`, `configureServer`, `configurePreviewServer`, `closeServer`, `closePreviewServer`, `buildApp`.
- **环境** (称为每个环境,暴露于 `this.environment`所有滚落的钩子, `transformIndexHtml`, `handleHotUpdate`/`hotUpdate`, `configEnvironment`, `applyToEnvironment`.

<a id="cleanup-hooks-vite-8"></a>

## 清理钩( Vite 8) :

`closeServer({ reason })` 在 Dev 服务器被撕毁后运行( D)`reason` is `'restart'` or `'close'`); `closePreviewServer()` 是预览等效的。使用来处置在 `configureServer`.

```ts
{
  name: 'close-server',
  configureServer(server) { this.resource = createResource() },
  async closeServer({ reason }) {
    if (reason === 'close') await this.resource.dispose()
  },
}
```

<a id="plugin-context-meta-vite-8"></a>

## 插件上下文元( Vite 8)

- `this.meta.viteVersion` ——当前Vite版本字符串.
- `this.meta.rolldownVersion` ——仅在Roll-down-power Vite(8+)上定义;将其用于分支行为.

<a id="output-bundle-metadata"></a>

## 输出套装元数据

在构建过程中,Vite 增加了滚动输出对象 `viteMetadata` - 检查已发射 CSS/assets 不含 `build.manifest`:

```ts
{
  name: 'output-metadata',
  enforce: 'post',
  generateBundle(_, bundle) {
    for (const output of Object.values(bundle)) {
      const css = output.viteMetadata?.importedCss       // Set<string>
      const assets = output.viteMetadata?.importedAssets  // Set<string>
    }
  },
}
```

<a id="referencing-emitted-assets"></a>

## 转让资产

`this.emitFile({ type: 'asset', ... })` returns a `referenceId`; 解决其最后 URL 后说:

- In JS: `import.meta.ROLLDOWN_FILE_URL_<referenceId>`
- In CSS/HTML: `__VITE_ASSET__<referenceId>__`

<a id="client-server-communication"></a>

## 客户-服务员通信

服务器到客户端 :

```ts
configureServer(server) {
  server.ws.send('my:event', { msg: 'hello' })
}
```

客户端 :

```ts
if (import.meta.hot) {
  import.meta.hot.on('my:event', (data) => {
    console.log(data.msg)
  })
}
```

客户端到服务器 :

```ts
// Client
import.meta.hot.send('my:from-client', { msg: 'Hey!' })

// Server
server.ws.on('my:from-client', (data, client) => {
  client.send('my:ack', { msg: 'Got it!' })
})
```

<!--
来源参考：
- https://vite.dev/guide/api-plugin
-->
