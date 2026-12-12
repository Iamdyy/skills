---
name: transformer-attributify-jsx
description: "支持无值分解在 JSX/TSX"
---

<a id="transformer-attributify-jsx"></a>

# 变形器分配 JSX

修复无值的分解模式 JSX 地点 `<div foo>` becomes `<div foo={true}>`.

<a id="the-problem"></a>

## 问题

In JSX,无值属性转换为:

```jsx
// You write
<div m-2 rounded text-teal-400 />

// JSX compiles to
<div m-2={true} rounded={true} text-teal-400={true} />
```

The `={true}` 断开 UnoCSS 解析检测。

<a id="installation"></a>

## 安装

```ts
import { 
  defineConfig, 
  presetAttributify, 
  transformerAttributifyJsx 
} from 'unocss'

export default defineConfig({
  presets: [
    presetAttributify(),
  ],
  transformers: [
    transformerAttributifyJsx(),
  ],
})
```

<a id="how-it-works"></a>

## 如何运作

变压器转换 JSX 布尔属性返回字符串 :

```jsx
// Input (after JSX compilation)
<div m-2={true} rounded={true} />

// Output (transformed)
<div m-2="" rounded="" />
```

现在UnoCSS可以适当提取编解类.

<a id="options"></a>

## 选项

```ts
transformerAttributifyJsx({
  // Only transform specific attributes
  // Default: transforms all that match attributify patterns
  blocklist: ['text', 'font'],
})
```

<a id="when-to-use"></a>

## 何时使用

使用时需要:
- React
- Preact
- Solid
- Any JSX- 基础框架

以无值编码语法 :

```jsx
// This needs the transformer
<div flex items-center gap-4 />

// This works without transformer (has values)
<div flex="~" items="center" gap="4" />
```

<a id="framework-setup"></a>

## 框架设置

### React

```ts
// vite.config.ts
import React from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'

export default {
  plugins: [
    UnoCSS(), // Must be before React
    React(),
  ],
}
```

```ts
// uno.config.ts
import { 
  defineConfig, 
  presetAttributify, 
  presetWind3,
  transformerAttributifyJsx 
} from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetAttributify(),
  ],
  transformers: [
    transformerAttributifyJsx(),
  ],
})
```

### Preact

与反应相同, 使用 `@preact/preset-vite` or `@prefresh/vite`.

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

<a id="typescript-support"></a>

## 类型脚本支持

添加类型声明 :

```ts
// shims.d.ts
import type { AttributifyAttributes } from '@unocss/preset-attributify'

declare module 'react' {
  interface HTMLAttributes<T> extends AttributifyAttributes {}
}
```

<!-- 
来源参考：
- https://unocss.dev/transformers/attributify-jsx
-->
