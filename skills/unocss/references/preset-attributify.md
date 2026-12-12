---
name: preset-attributify
description: "集团公用事业 HTML 属性而不是类"
---

<a id="preset-attributify"></a>

# 预设分配

集团公用事业 HTML 属性,用于更好的可读性。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetAttributify, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetAttributify(),
  ],
})
```

<a id="basic-usage"></a>

## 基本用途

代替长类字符串 :

```html
<button class="bg-blue-400 hover:bg-blue-500 text-sm text-white font-mono font-light py-2 px-4 rounded border-2 border-blue-200">
  Button
</button>
```

属性中按前缀分组 :

```html
<button
  bg="blue-400 hover:blue-500"
  text="sm white"
  font="mono light"
  p="y-2 x-4"
  border="2 rounded blue-200"
>
  Button
</button>
```

<a id="prefix-self-referencing"></a>

## 前缀自引用

与前缀相匹配的公用事业(`flex`, `grid`, `border`), use `~`:

```html
<!-- Before -->
<button class="border border-red">Button</button>

<!-- After -->
<button border="~ red">Button</button>
```

<a id="valueless-attributify"></a>

## 无值分配

使用公用设施作为布尔属性 :

```html
<div m-2 rounded text-teal-400 />
```

<a id="handling-property-conflicts"></a>

## 处理财产冲突

当属性名称与 HTML 属性 :

```html
<!-- Use un- prefix -->
<a un-text="red">Text color to red</a>
```

<a id="enforce-prefix"></a>

### 执行前缀

```ts
presetAttributify({
  prefix: 'un-',
  prefixedOnly: true,
})
```

<a id="options"></a>

## 选项

```ts
presetAttributify({
  strict: false,           // Only generate CSS for attributify
  prefix: 'un-',           // Attribute prefix
  prefixedOnly: false,     // Require prefix for all
  nonValuedAttribute: true, // Support valueless attributes
  ignoreAttributes: [],    // Attributes to ignore
  trueToNonValued: false,  // Treat value="true" as valueless
})
```

<a id="typescript-support"></a>

## 类型脚本支持

### Vue 3

```ts
// html.d.ts
declare module '@vue/runtime-dom' {
  interface HTMLAttributes { [key: string]: any }
}
declare module '@vue/runtime-core' {
  interface AllowedComponentProps { [key: string]: any }
}
export {}
```

### React

```ts
import type { AttributifyAttributes } from '@unocss/preset-attributify'

declare module 'react' {
  interface HTMLAttributes<T> extends AttributifyAttributes {}
}
```

<a id="jsx-support"></a>

## JSX 支持

For JSX 地点 `<div foo>` becomes `<div foo={true}>`:

```ts
import { transformerAttributifyJsx } from 'unocss'

export default defineConfig({
  transformers: [
    transformerAttributifyJsx(),
  ],
})
```

**Important:** 仅在下列情况下使用 adtributization `uno.config.*` shows `presetAttributify()` 已启用。

<!-- 
来源参考：
- https://unocss.dev/presets/attributify
-->
