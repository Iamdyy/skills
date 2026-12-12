---
name: test-environments
description: "为浏览器 API 配置 jsdom 等环境, happy-dom"
---

<a id="test-environments"></a>

# 测试环境

<a id="available-environments"></a>

## 可用环境

- `node` (默认) - Node.js 环境
- `jsdom` - 类似浏览器的 DOM APIs
- `happy-dom` - 更快的Jsdom的替代品
- `edge-runtime` - Vercel Edge 运行时间

<a id="configuration"></a>

## 配置

```ts
// vitest.config.ts
defineConfig({
  test: {
    environment: 'jsdom',
    
    // Environment-specific options
    environmentOptions: {
      jsdom: {
        url: 'http://localhost',
      },
    },
  },
})
```

<a id="installing-environment-packages"></a>

## 安装环境软件包

```bash
# jsdom
npm i -D jsdom

# happy-dom (faster, fewer APIs)
npm i -D happy-dom
```

<a id="per-file-environment"></a>

## 单体环境

在文件顶端使用魔法注释 :

```ts
// @vitest-environment jsdom

import { expect, test } from 'vitest'

test('DOM test', () => {
  const div = document.createElement('div')
  expect(div).toBeInstanceOf(HTMLDivElement)
})
```

<a id="jsdom-environment"></a>

## jsdom 环境

完整浏览器环境模拟 :

```ts
// @vitest-environment jsdom

test('DOM manipulation', () => {
  document.body.innerHTML = '<div id="app"></div>'
  
  const app = document.getElementById('app')
  app.textContent = 'Hello'
  
  expect(app.textContent).toBe('Hello')
})

test('window APIs', () => {
  expect(window.location.href).toBeDefined()
  expect(localStorage).toBeDefined()
})
```

<a id="jsdom-options"></a>

### jsdom 选项

```ts
defineConfig({
  test: {
    environmentOptions: {
      jsdom: {
        url: 'http://localhost:3000',
        html: '<!DOCTYPE html><html><body></body></html>',
        userAgent: 'custom-agent',
        resources: 'usable',
      },
    },
  },
})
```

<a id="happy-dom-environment"></a>

## 快乐度环境

更快但更少的 API :

```ts
// @vitest-environment happy-dom

test('basic DOM', () => {
  const el = document.createElement('div')
  el.className = 'test'
  expect(el.className).toBe('test')
})
```

<a id="multiple-environments-per-project"></a>

## 每个项目的多重环境

在不同环境中使用项目 :

```ts
defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'dom',
          include: ['tests/dom/**/*.test.ts'],
          environment: 'jsdom',
        },
      },
    ],
  },
})
```

<a id="custom-environment"></a>

## 自定义环境

创建自定义环境包 :

```ts
// vitest-environment-custom/index.ts
import type { Environment } from 'vitest/runtime'

export default <Environment>{
  name: 'custom',
  viteEnvironment: 'ssr', // or 'client'
  
  setup() {
    // Setup global state
    globalThis.myGlobal = 'value'
    
    return {
      teardown() {
        delete globalThis.myGlobal
      },
    }
  },
}
```

使用时间 :

```ts
defineConfig({
  test: {
    environment: 'custom',
  },
})
```

<a id="environment-with-vm"></a>

## 环境与 VM

完全隔离:

```ts
export default <Environment>{
  name: 'isolated',
  viteEnvironment: 'ssr',
  
  async setupVM() {
    const vm = await import('node:vm')
    const context = vm.createContext()
    
    return {
      getVmContext() {
        return context
      },
      teardown() {},
    }
  },
  
  setup() {
    return { teardown() {} }
  },
}
```

<a id="browser-mode-separate-from-environments"></a>

## 浏览器模式( 从环境分离)

用于真实浏览器测试,请使用 Vitest 浏览器模式。 in **v4 提供者是一个对象** (不是字符串),且上下文导入自 `vitest/browser`:

```ts
import { playwright } from '@vitest/browser-playwright'

defineConfig({
  test: {
    browser: {
      enabled: true,
      provider: playwright({ launchOptions: { slowMo: 100 } }),
      instances: [{ browser: 'chromium' }], // or 'firefox', 'webkit'
    },
  },
})
```

```ts
import { page } from 'vitest/browser' // v4: was '@vitest/browser/context'
```

> v5: DOM- 环境全球任务(例如: `window.innerWidth`现在向基层宣传 jsdom/happy-dom 定位器是 exact/strict 默认(`getByText('Item')` 不再匹配 `Item 1`). `browser.api` 已贬值 : 移动到顶层 `api` 选项。浏览器模式添加一个内置的 Trace View(`browser.traceView: true`).

<a id="css-and-assets"></a>

## CSS 资产

In jsdom/happy-dom配置 CSS 处理 :

```ts
defineConfig({
  test: {
    css: true, // Process CSS
    
    // Or with options
    css: {
      include: /\.module\.css$/,
      modules: {
        classNameStrategy: 'non-scoped',
      },
    },
  },
})
```

<a id="fixing-external-dependencies"></a>

## 修复外部依赖

如果外部解析失败 CSS/asset 错误 :

```ts
defineConfig({
  test: {
    server: {
      deps: {
        inline: ['problematic-package'],
      },
    },
  },
})
```

<a id="key-points"></a>

## 要点

- 默认为 `node` - 没有浏览器 API
- Use `jsdom` 用于完整浏览器模拟
- Use `happy-dom` 进行更快速的基本测试 DOM
- 每个文件环境通过 `// @vitest-environment` comment
- 使用多个环境配置的项目
- 浏览器模式用于真正的浏览器测试, 而非环境

<!-- 
来源参考：
- https://vitest.dev/guide/environment.html
-->
