---
name: preset-mini
description: "UNOCSS 基本公用事业的最小预置"
---

<a id="preset-mini"></a>

# 预设迷你

只有基本规则和变体的最小预设。自定义预设的良好起点 。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetMini } from 'unocss'

export default defineConfig({
  presets: [
    presetMini(),
  ],
})
```

<a id="whats-included"></a>

## 包含的内容

子集数 `preset-wind3` 与基本公用事业接轨 CSS 属性 :

- 基本间隔( 边距、 垫)
- 显示( 弹性、 网格、 块等)
- 定位(绝对、相对、固定)
- 尺寸( 宽度, 高度)
- 颜色( 文本、 背景、 边框)
- 类型学基础(字体大小、字体重量)
- 边界和边界辐射
- 基本转变和过渡

<a id="whats-not-included"></a>

## 未包含的功能

有观点或复杂的Tailwind公用事业:
- `container`
- 复杂动画
- Gradients
- 高级打字
- Prose 类

<a id="use-cases"></a>

## 使用大小写

1. **构建自定义预设** - 从迷你开始,只添加你需要的
2. **最小捆绑大小** - 当你只需要基本公用设施时
3. **Learning** - 了解UnoCSS核心而不包含尾风复杂度

<a id="dark-mode"></a>

## 黑暗模式

与预设的风向3相同 :

```ts
presetMini({
  dark: 'class' // or 'media'
})
```

```html
<div class="dark:bg-red:10" />
```

基于类 :
```css
.dark .dark\:bg-red\:10 {
  background-color: rgb(248 113 113 / 0.1);
}
```

媒体查询 :
```css
@media (prefers-color-scheme: dark) {
  .dark\:bg-red\:10 {
    background-color: rgb(248 113 113 / 0.1);
  }
}
```

<a id="css-layer-variant"></a>

## CSS  @ layer 变体

Native CSS 层支持 :

```html
<div class="layer-foo:p4" />
```

```css
@layer foo {
  .layer-foo\:p4 {
    padding: 1rem;
  }
}
```

<a id="theme-customization"></a>

## 主题自定义

```ts
presetMini({
  theme: {
    colors: {
      veryCool: '#0000ff',
      brand: {
        primary: 'hsl(var(--hue, 217) 78% 51%)',
      }
    },
  }
})
```

**Note:** `breakpoints` 财产被覆盖,而不是合并。

<a id="options"></a>

## 选项

```ts
presetMini({
  // Dark mode: 'class' | 'media' | { light: string, dark: string }
  dark: 'class',
  
  // Generate [group=""] instead of .group for attributify
  attributifyPseudo: false,
  
  // CSS variable prefix (default: 'un-')
  variablePrefix: 'un-',
  
  // Utility prefix
  prefix: undefined,
  
  // Preflight generation: true | false | 'on-demand'
  preflight: true,
})
```

<a id="building-on-mini"></a>

## 以迷你号为基础

创建自定义预设扩展迷你 :

```ts
import { presetMini } from 'unocss'
import type { Preset } from 'unocss'

export const myPreset: Preset = {
  name: 'my-preset',
  presets: [presetMini()],
  rules: [
    // Add custom rules
    ['card', { 'border-radius': '8px', 'box-shadow': '0 2px 8px rgba(0,0,0,0.1)' }],
  ],
  shortcuts: {
    'btn': 'px-4 py-2 rounded bg-blue-500 text-white',
  },
}
```

<!-- 
来源参考：
- https://unocss.dev/presets/mini
-->
