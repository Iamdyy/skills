---
name: preset-wind3
description: "Tailwind CSS / Windi CSS UnoCSS 的兼容预设"
---

<a id="preset-wind3"></a>

# 预设风向3

尾风 CSS / Windi CSS 兼容的预设。最常用的预设用于 UnoCSS 。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
  ],
})
```

**Note:** `@unocss/preset-uno` and `@unocss/preset-wind` 已贬值,并重新命名为 `@unocss/preset-wind3`.

<a id="features"></a>

## 功能

- 全尾风 CSS v3 兼容性
- 暗模式( E)`dark:`, `@dark:`)
- 所有响应变体(`sm:`, `md:`, `lg:`, `xl:`, `2xl:`)
- 所有标准公用事业(弹性、网格、间距、颜色、打字等)
- 动画支持(包括 Animate.css 动画).

<a id="dark-mode"></a>

## 黑暗模式

<a id="class-based-default"></a>

### 基于类( 默认)

```html
<div class="dark:bg-gray-800">
```

Generates: `.dark .dark\:bg-gray-800 { ... }`

<a id="media-query-based"></a>

### 基于媒体查询

```ts
presetWind3({
  dark: 'media'
})
```

Generates: `@media (prefers-color-scheme: dark) { ... }`

<a id="opt-in-media-query"></a>

### Opt- in 媒体查询

Use `@dark:` 不论配置 :

```html
<div class="@dark:bg-gray-800">
```

<a id="options"></a>

## 选项

```ts
presetWind3({
  // Dark mode strategy
  dark: 'class', // 'class' | 'media' | { light: '.light', dark: '.dark' }
  
  // Generate pseudo selector as [group=""] instead of .group
  attributifyPseudo: false,
  
  // CSS custom properties prefix
  variablePrefix: 'un-',
  
  // Utils prefix
  prefix: '',
  
  // Generate preflight CSS
  preflight: true, // true | false | 'on-demand'
  
  // Mark all utilities as !important
  important: false, // boolean | string (selector)
})
```

<a id="important-option"></a>

### 重要选项

制造所有公用事业 `!important`:

```ts
presetWind3({
  important: true,
})
```

或带选择器增强特异性的范围,而不包含 `!important`:

```ts
presetWind3({
  important: '#app',
})
```

Output: `#app :is(.dark .dark\:bg-blue) { ... }`

<a id="differences-from-tailwind-css"></a>

## 与 Tailwind 的差异 CSS

<a id="quotes-not-supported"></a>

### 引文未支持

Template 引文因提取器而无效 :

```html
<!-- Won't work -->
<div class="before:content-['']">

<!-- Use shortcut instead -->
<div class="before:content-empty">
```

<a id="background-position"></a>

### 背景位置

Use `position:` 自定义值的前缀 :

```html
<!-- Tailwind -->
<div class="bg-[center_top_1rem]">

<!-- UnoCSS -->
<div class="bg-[position:center_top_1rem]">
```

<a id="animations"></a>

### 动画

UnoCSS 集成系统 Animate.css. Use `-alt` 后缀 Animate.css 名称冲突时的版本 :

- `animate-bounce` - 尾风版
- `animate-bounce-alt` - Animate.css version

自定义动画 :

```ts
theme: {
  animation: {
    keyframes: {
      custom: '{0%, 100% { opacity: 0; } 50% { opacity: 1; }}',
    },
    durations: {
      custom: '1s',
    },
    timingFns: {
      custom: 'ease-in-out',
    },
    counts: {
      custom: 'infinite',
    },
  }
}
```

<a id="differences-from-windi-css"></a>

## 与云迪的区别 CSS

| Windi CSS | UnoCSS |
|-----------|--------|
| `<sm:p-1` | `lt-sm:p-1` |
| `@lg:p-1` | `at-lg:p-1` |
| `>xl:p-1` | `xl:p-1` |

括号语法使用 `_` 改为 `,`:

```html
<!-- Windi CSS -->
<div class="grid-cols-[1fr,10px,max-content]">

<!-- UnoCSS -->
<div class="grid-cols-[1fr_10px_max-content]">
```

<a id="experimental-media-hover"></a>

## 实验性:媒体漫游

触摸设备上粘滞的地址 :

```html
<div class="@hover-text-red">
```

Generates:
```css
@media (hover: hover) and (pointer: fine) {
  .\@hover-text-red:hover { ... }
}
```

<!-- 
来源参考：
- https://unocss.dev/presets/wind3
-->
