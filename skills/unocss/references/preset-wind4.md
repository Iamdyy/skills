---
name: preset-wind4
description: "Tailwind CSS v4 具有增强功能的兼容预设"
---

<a id="preset-wind4"></a>

# 预设风向4

尾风 CSS v4 兼容的预设。 用现代增强预设的风力 3 CSS 特性。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetWind4 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind4(),
  ],
})
```

<a id="key-differences-from-wind3"></a>

## 与 Wind3 的密钥差异

<a id="built-in-css-reset"></a>

### 内建 CSS Reset

没必要了 `@unocss/reset` - 重置是内置的:

```ts
// Remove these imports
import '@unocss/reset/tailwind.css' // ❌ Not needed
import '@unocss/reset/tailwind-compat.css' // ❌ Not needed

// Enable in config
presetWind4({
  preflights: {
    reset: true,
  },
})
```

<a id="oklch-color-model"></a>

### OKLCH 颜色模型

Uses `oklch` 为更好的颜色感知和对比。不兼容 `presetLegacyCompat`.

<a id="theme-css-variables"></a>

### 主题 CSS 变量

自动生成 CSS  来自主题的变量 :

```css
:root, :host {
  --spacing: 0.25rem;
  --font-sans: ui-sans-serif, system-ui, sans-serif;
  --colors-black: #000;
  --colors-white: #fff;
  /* ... */
}
```

<a id="property-css-rules"></a>

### @ 财产 CSS Rules

Uses `@property` 用于更好的浏览器优化 :

```css
@property --un-text-opacity {
  syntax: '<percentage>';
  inherits: false;
  initial-value: 100%;
}
```

<a id="theme-key-changes"></a>

### 主题密钥更改

| 预设风向3 | 预设风向4 |
|--------------|--------------|
| `fontFamily` | `font` |
| `fontSize` | `text.fontSize` |
| `lineHeight` | `text.lineHeight` 或 时 间 `leading` |
| `letterSpacing` | `text.letterSpacing` 或 时 间 `tracking` |
| `borderRadius` | `radius` |
| `easing` | `ease` |
| `breakpoints` | `breakpoint` |
| `verticalBreakpoints` | `verticalBreakpoint` |
| `boxShadow` | `shadow` |
| `transitionProperty` | `property` |
| `container.maxWidth` | `containers.maxWidth` |
| 大小属性( E)`width`, `height`等) (中文(简体). | 统一到 `spacing` |

<a id="options"></a>

## 选项

```ts
presetWind4({
  preflights: {
    // Built-in reset styles
    reset: true,
    
    // Theme CSS variables generation
    theme: 'on-demand', // true | false | 'on-demand'
    
    // @property CSS rules
    property: true,
  },
})
```

<a id="theme-variable-processing"></a>

### 主题变量处理

将主题变量的 rem 转换为 px :

```ts
import { createRemToPxProcessor } from '@unocss/preset-wind4/utils'

presetWind4({
  preflights: {
    theme: {
      mode: 'on-demand',
      process: createRemToPxProcessor(),
    }
  },
})

// Also apply to utilities
export default defineConfig({
  postprocess: [createRemToPxProcessor()],
})
```

<a id="property-layer-customization"></a>

### 属性层自定义

```ts
presetWind4({
  preflights: {
    property: {
      // Custom parent wrapper
      parent: '@layer custom-properties',
      // Custom selector
      selector: ':where(*, ::before, ::after)',
    },
  },
})
```

Remove `@supports` wrapper:

```ts
presetWind4({
  preflights: {
    property: {
      parent: false,
    },
  },
})
```

<a id="generated-layers"></a>

## 生成图层

| Layer | 说明 | Order |
|-------|-------------|-------|
| `properties` | CSS `@property` 规则 | -200 |
| `theme` | Theme CSS 变量 | -150 |
| `base` | Reset/preflight 样式 | -100 |

<a id="themedefaults"></a>

## 主题. 默认

重置样式的全局默认配置 :

```ts
import type { Theme } from '@unocss/preset-wind4/theme'

const defaults: Theme['default'] = {
  transition: {
    duration: '150ms',
    timingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  font: {
    family: 'var(--font-sans)',
    featureSettings: 'var(--font-sans--font-feature-settings)',
    variationSettings: 'var(--font-sans--font-variation-settings)',
  },
  monoFont: {
    family: 'var(--font-mono)',
    // ...
  },
}
```

<a id="compatibility-notes"></a>

## 兼容性说明

### presetRemToPx

不需要 - 使用内置处理器代替 :

```ts
presetWind4({
  preflights: {
    theme: {
      process: createRemToPxProcessor(),
    }
  },
})
```

### presetLegacyCompat

**不兼容** 带有预设风向4的 `oklch` 颜色模型。

<a id="migration-from-wind3"></a>

## 从Wind3迁移

1. 根据上表更新主题密钥
2. Remove `@unocss/reset` imports
3. Enable `preflights.reset: true`
4. 测试颜色输出( oklch vs rgb)
5. 更新任何自定义主题扩展

```ts
// Before (wind3)
theme: {
  fontFamily: { sans: 'Roboto' },
  fontSize: { lg: '1.125rem' },
  breakpoints: { sm: '640px' },
}

// After (wind4)
theme: {
  font: { sans: 'Roboto' },
  text: { lg: { fontSize: '1.125rem' } },
  breakpoint: { sm: '640px' },
}
```

<a id="when-to-use-wind4"></a>

## 何时使用风向4

Choose **预设风向4** when:
- 启动新项目
- 瞄准现代浏览器
- 想要内置重置和 CSS 变量
- 遵循 Tailwind v4 公约

Choose **预设风向3** when:
- 需要遗留浏览器支持
- 从 Tailwind v3 移动
- Using presetLegacyCompat
- 想要稳定, 证明的预设

<!-- 
来源参考：
- https://unocss.dev/presets/wind4
-->
