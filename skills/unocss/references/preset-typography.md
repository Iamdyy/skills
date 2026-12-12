---
name: preset-typography
description: "香草上打印默认的Prose 类 HTML 内容"
---

<a id="preset-typography"></a>

# 预设打字法

在香草上添加打印默认值的Prose 类 HTML 内容。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetTypography, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(), // Required!
    presetTypography(),
  ],
})
```

<a id="basic-usage"></a>

## 基本用途

```html
<article class="prose">
  <h1>My Article</h1>
  <p>This is styled with typographic defaults...</p>
</article>
```

<a id="sizes"></a>

## 尺寸

```html
<article class="prose prose-sm">Small</article>
<article class="prose prose-base">Base (default)</article>
<article class="prose prose-lg">Large</article>
<article class="prose prose-xl">Extra large</article>
<article class="prose prose-2xl">2X large</article>
```

Responsive:
```html
<article class="prose prose-sm md:prose-base lg:prose-lg">
  Responsive typography
</article>
```

<a id="colors"></a>

## 颜色

```html
<article class="prose prose-gray">Gray (default)</article>
<article class="prose prose-slate">Slate</article>
<article class="prose prose-blue">Blue</article>
```

<a id="dark-mode"></a>

## 黑暗模式

```html
<article class="prose dark:prose-invert">
  Dark mode typography
</article>
```

<a id="excluding-elements"></a>

## 不包括要件

```html
<article class="prose">
  <p>Styled</p>
  <div class="not-prose">
    <p>NOT styled</p>
  </div>
</article>
```

**Note:** `not-prose` 只做一个班级的工作。

<a id="options"></a>

## 选项

```ts
presetTypography({
  selectorName: 'prose',      // Custom selector
  cssVarPrefix: '--un-prose', // CSS variable prefix
  important: false,           // Make !important
  cssExtend: {
    'code': { color: '#8b5cf6' },
    'a:hover': { color: '#f43f5e' },
  },
})
```

<!-- 
来源参考：
- https://unocss.dev/presets/typography
-->
