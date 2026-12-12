---
name: unocss-vite-integration
description: "设置 UnoCSS 并带有 Vite 和框架专用提示"
---

<a id="unocss-vite-integration"></a>

# UnoCSS 虚拟集成

Vite插件是使用UnoCSS的最常用方式.

<a id="installation"></a>

## 安装

```bash
pnpm add -D unocss
```

```ts
// vite.config.ts
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    UnoCSS(),
  ],
})
```

创建配置文件 :

```ts
// uno.config.ts
import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
  ],
})
```

添加到条目中 :

```ts
// main.ts
import 'virtual:uno.css'
```

<a id="modes"></a>

## 模式

<a id="global-default"></a>

### 全局( 默认)

标准模式 - 生成全局 CSS  通过下列途径注入: `uno.css` import.

```ts
import 'virtual:uno.css'
```

<a id="vue-scoped"></a>

### 视镜

生成的喷射 CSS 输入 Vue SFC `<style scoped>`.

```ts
UnoCSS({
  mode: 'vue-scoped',
})
```

<a id="shadow-dom"></a>

### 阴影度

用于使用阴影的 Web 组件 DOM:

```ts
UnoCSS({
  mode: 'shadow-dom',
})
```

在组件样式中添加占位符 :

```ts
const template = document.createElement('template')
template.innerHTML = `
<style>
  :host { ... }
  @unocss-placeholder
</style>
<div class="m-1em">...</div>
`
```

<a id="per-module-experimental"></a>

### 每模块(实验)

Generates CSS  每个模块都有可选的范围界定。

<a id="dist-chunk-experimental"></a>

### 双圆( 实验)

Generates CSS  每块建材 MPA.

<a id="devtools-support"></a>

## DevTools 支持系统

直接在浏览器 DevTools 中编辑类 :

```ts
import 'virtual:uno.css'
import 'virtual:unocss-devtools'
```

**Warning:** 使用突变观察员来检测变化。 脚本中的动态类也将包含其中 。

<a id="framework-specific-setup"></a>

## 框架特定设置

### React

```ts
// vite.config.ts
import React from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'

export default {
  plugins: [
    UnoCSS(), // Must be before React when using attributify
    React(),
  ],
}
```

**Note:** Remove `tsc` 如果使用, 从构建脚本 `@unocss/preset-attributify`.

### Vue

工作在盒子之外 与 `@vitejs/plugin-vue`.

### Svelte

```ts
import { svelte } from '@sveltejs/vite-plugin-svelte'
import extractorSvelte from '@unocss/extractor-svelte'
import UnoCSS from 'unocss/vite'

export default {
  plugins: [
    UnoCSS({
      extractors: [extractorSvelte()],
    }),
    svelte(),
  ],
}
```

支持 `class:foo` 和 `class:foo={bar}` 语法。

### SvelteKit

与斯维尔特相同,使用 `sveltekit()` from `@sveltejs/kit/vite`。在默认全局模式中,没有 `main.ts` 条目,因此从根版式中导入样式表 :

```svelte
<!-- src/routes/+layout.svelte -->
<script>
  import 'virtual:uno.css'
</script>
```

### Solid

```ts
import UnoCSS from 'unocss/vite'
import solidPlugin from 'vite-plugin-solid'

export default {
  plugins: [
    UnoCSS(),
    solidPlugin(),
  ],
}
```

### Preact

```ts
import Preact from '@preact/preset-vite'
import UnoCSS from 'unocss/vite'

export default {
  plugins: [
    UnoCSS(),
    Preact(),
  ],
}
```

### Elm

```ts
import Elm from 'vite-plugin-elm'
import UnoCSS from 'unocss/vite'

export default {
  plugins: [
    Elm(),
    UnoCSS(),
  ],
}
```

<a id="web-components-lit"></a>

### Web 组件( 鼠标)

```ts
UnoCSS({
  mode: 'shadow-dom',
  shortcuts: [
    { 'cool-blue': 'bg-blue-500 text-white' },
  ],
})
```

```ts
// my-element.ts
@customElement('my-element')
export class MyElement extends LitElement {
  static styles = css`
    :host { ... }
    @unocss-placeholder
  `
}
```

支持用 `part-[<part-name>]:<utility>` 设置 `::part` 样式。

<a id="inspector"></a>

## 检查器

Visit `http://localhost:5173/__unocss` 在dev 模式中以 :

- 检查生成 CSS 规则
- 查看每个文件的应用类
- 测试公用事业 REPL

<a id="legacy-browser-support"></a>

## 遗产浏览器支持

With `@vitejs/plugin-legacy`:

```ts
import legacy from '@vitejs/plugin-legacy'
import UnoCSS from 'unocss/vite'

export default {
  plugins: [
    UnoCSS({
      legacy: {
        renderModernChunks: false,
      },
    }),
    legacy({
      targets: ['defaults', 'not IE 11'],
      renderModernChunks: false,
    }),
  ],
}
```

<a id="vanillajs--typescript"></a>

## 香草JS / 类型脚本

默认, `.js` and `.ts` 未提取文件。 配置包含 :

```ts
// uno.config.ts
export default defineConfig({
  content: {
    pipeline: {
      include: [
        /\.(vue|svelte|[jt]sx|html)($|\?)/,
        'src/**/*.{js,ts}',
      ],
    },
  },
})
```

或者在文件中使用魔法注释 :

```ts
// @unocss-include
export const classes = {
  active: 'bg-primary text-white',
}
```

<!-- 
来源参考：
- https://unocss.dev/integrations/vite
-->
