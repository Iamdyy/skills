---
name: unocss-theme
description: "颜色、断点和设计符号的定点系统"
---

<a id="unocss-theme"></a>

# UnoCSS 主题

UnoCSS 支持类似 Tailwind 的主题 CSS / Windi CSS. The `theme` 属性与默认主题一起深入。

<a id="basic-usage"></a>

## 基本用途

```ts
theme: {
  colors: {
    veryCool: '#0000ff', // class="text-very-cool"
    brand: {
      primary: 'hsl(var(--hue, 217) 78% 51%)', // class="bg-brand-primary"
      DEFAULT: '#942192' // class="bg-brand"
    },
  },
}
```

<a id="using-theme-in-rules"></a>

## 在规则中使用主题

访问动态规则中的主题值 :

```ts
rules: [
  [/^text-(.*)$/, ([, c], { theme }) => {
    if (theme.colors[c])
      return { color: theme.colors[c] }
  }],
]
```

<a id="using-theme-in-variants"></a>

## 使用变量中的主题

```ts
variants: [
  {
    name: 'variant-name',
    match(matcher, { theme }) {
      // Access theme.breakpoints, theme.colors, etc.
    },
  },
]
```

<a id="using-theme-in-shortcuts"></a>

## 在快捷键中使用主题

```ts
shortcuts: [
  [/^badge-(.*)$/, ([, c], { theme }) => {
    if (Object.keys(theme.colors).includes(c))
      return `bg-${c}4:10 text-${c}5 rounded`
  }],
]
```

<a id="breakpoints"></a>

## 断点

**Warning:** Custom `breakpoints` object **overrides** 默认,而不是合并。

```ts
theme: {
  breakpoints: {
    sm: '320px',
    md: '640px',
  },
}
```

Only `sm:` and `md:` 变体将可用。

<a id="inherit-default-breakpoints"></a>

### 继承默认断点

Use `extendTheme` 以默认值合并 :

```ts
extendTheme: (theme) => {
  return {
    ...theme,
    breakpoints: {
      ...theme.breakpoints,
      sm: '320px',
      md: '640px',
    },
  }
}
```

**Note:** `verticalBreakpoints` 用于垂直布局的工作相同。

<a id="breakpoint-sorting"></a>

### 中断点排序

断点按大小排序。 使用一致的单位来避免错误 :

```ts
theme: {
  breakpoints: {
    sm: '320px',
    // Don't mix units - convert rem to px
    // md: '40rem', // Bad
    md: `${40 * 16}px`, // Good
    lg: '960px',
  },
}
```

<a id="extendtheme"></a>

## 扩展主题

`extendTheme` 让您修改合并的主题对象 :

<a id="mutate-theme"></a>

### 变异主题

```ts
extendTheme: (theme) => {
  theme.colors.veryCool = '#0000ff'
  theme.colors.brand = {
    primary: 'hsl(var(--hue, 217) 78% 51%)',
  }
}
```

<a id="replace-theme"></a>

### 替换主题

返回新对象以完全替换 :

```ts
extendTheme: (theme) => {
  return {
    ...theme,
    colors: {
      ...theme.colors,
      veryCool: '#0000ff',
    },
  }
}
```

<a id="theme-differences-in-presets"></a>

## 预设中的主题差异

<a id="preset-wind3-vs-preset-wind4"></a>

### 预设风向3 vs 预设风向4

| 预设风向3 | 预设风向4 |
|--------------|--------------|
| `fontFamily` | `font` |
| `fontSize` | `text.fontSize` |
| `lineHeight` | `text.lineHeight` 或 时 间 `leading` |
| `letterSpacing` | `text.letterSpacing` 或 时 间 `tracking` |
| `borderRadius` | `radius` |
| `easing` | `ease` |
| `breakpoints` | `breakpoint` |
| `boxShadow` | `shadow` |
| `transitionProperty` | `property` |

<a id="common-theme-keys"></a>

## 常见主题密钥

- `colors` - 彩色调色板
- `breakpoints` - 反应断点
- `fontFamily` - 字体堆栈
- `fontSize` - 文本大小
- `spacing` - 间距尺度
- `borderRadius` - 边界半径值
- `boxShadow` - 影子定义
- `animation` - 动画关键框架和时间

<!-- 
来源参考：
- https://unocss.dev/config/theme
-->
