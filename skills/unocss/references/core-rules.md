---
name: unocss-rules
description: "静态和动态规则生成 CSS UNoCSS中的公用事业"
---

<a id="unocss-rules"></a>

# UnoCSS 规则

规则界定了公用事业类别和 CSS UnoCSS 有许多通过预设的内置规则,并允许自定义规则。

<a id="static-rules"></a>

## 静态规则

从类名简单映射到 CSS 属性 :

```ts
rules: [
  ['m-1', { margin: '0.25rem' }],
  ['font-bold', { 'font-weight': 700 }],
]
```

Usage: `<div class="m-1">` generates `.m-1 { margin: 0.25rem; }`

**Note:** Use CSS 带有连字符的属性语法(例如, `font-weight` not `fontWeight`. 引文属性加连字符.

<a id="dynamic-rules"></a>

## 动态规则

使用 RegExp 匹配器, 功能机构用于灵活的公用设施 :

```ts
rules: [
  // Match m-1, m-2, m-100, etc.
  [/^m-(\d+)$/, ([, d]) => ({ margin: `${d / 4}rem` })],
  
  // Access theme and context
  [/^p-(\d+)$/, (match, ctx) => ({ padding: `${match[1] / 4}rem` })],
]
```

该函数接收 :
1. RegExp 匹配结果( 解结构以获取捕获组)
2. 上下文对象为 `theme`, `symbols`, etc.

<a id="css-fallback-values"></a>

## CSS 回退方案值

返回 2D 阵列 CSS 属性后退( 浏览器兼容性) :

```ts
rules: [
  [/^h-(\d+)dvh$/, ([_, d]) => [
    ['height', `${d}vh`],
    ['height', `${d}dvh`],
  ]],
]
```

Generates: `.h-100dvh { height: 100vh; height: 100dvh; }`

<a id="special-symbols"></a>

## 特殊符号

Control CSS 输出带有符号 `@unocss/core`:

```ts
import { symbols } from '@unocss/core'

rules: [
  ['grid', {
    [symbols.parent]: '@supports (display: grid)',
    display: 'grid',
  }],
]
```

<a id="available-symbols"></a>

### 可用符号

| Symbol | 说明 |
|--------|-------------|
| `symbols.parent` | 父母包装(例如, `@supports`, `@media`) |
| `symbols.selector` | 修改选择器的函数 |
| `symbols.layer` | 设置 UnoCSS 层 |
| `symbols.variants` | 变异处理器阵列 |
| `symbols.shortcutsNoMerge` | 在快捷键中禁用合并 |
| `symbols.noMerge` | 禁用规则合并 |
| `symbols.sort` | 覆盖排序顺序 |
| `symbols.body` | 完全控制 CSS 体型 |

<a id="multi-selector-rules"></a>

## 多选择规则

使用生成器函数生成多个 CSS 规则 :

```ts
rules: [
  [/^button-(.*)$/, function* ([, color], { symbols }) {
    yield { background: color }
    yield {
      [symbols.selector]: selector => `${selector}:hover`,
      background: `color-mix(in srgb, ${color} 90%, black)`
    }
  }],
]
```

生成两者 `.button-red { background: red; }` and `.button-red:hover { ... }`

<a id="fully-controlled-rules"></a>

## 完全控制的规则

完整返回字符串 CSS 控制(高级) :

```ts
import { defineConfig, toEscapedSelector as e } from 'unocss'

rules: [
  [/^custom-(.+)$/, ([, name], { rawSelector, theme }) => {
    const selector = e(rawSelector)
    return `
${selector} { font-size: ${theme.fontSize.sm}; }
${selector}::after { content: 'after'; }
@media (min-width: ${theme.breakpoints.sm}) {
  ${selector} { font-size: ${theme.fontSize.lg}; }
}
`
  }],
]
```

**Warning:** 完全控制的规则 与变体不起作用 像 `hover:`.

<a id="symbolsbody-for-variant-support"></a>

## 变量支持的符号( body)

Use `symbols.body` 用自定义保留变量支持 CSS:

```ts
rules: [
  ['custom-red', {
    [symbols.body]: `
      font-size: 1rem;
      &::after { content: 'after'; }
      & > .bar { color: red; }
    `,
    [symbols.selector]: selector => `:is(${selector})`,
  }]
]
```

<a id="rule-ordering"></a>

## 规则排序

后来的规则具有更高的优先级。动态规则输出按字母顺序排列在组内。

<a id="rule-merging"></a>

## 规则合并

UnoCSS 合并相同的规则 CSS 机构:

```html
<div class="m-2 hover:m2">
```

Generates:
```css
.hover\:m2:hover, .m-2 { margin: 0.5rem; }
```

Use `symbols.noMerge` 用于禁用。

<!-- 
来源参考：
- https://unocss.dev/config/rules
-->
