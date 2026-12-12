---
name: unocss-variants
description: "应用变化如悬浮: 暗: 响应规则"
---

<a id="unocss-variants"></a>

# UnoCSS 变式

备选案文适用于对公用事业规则的修改,例如 `hover:`, `dark:`,或响应前缀。

<a id="how-variants-work"></a>

## 变式如何运作

匹配时 `hover:m-2`:

1. `hover:m-2` 从源头提取
2. 发送到所有变体进行匹配
3. `hover:` 变量匹配和返回 `m-2`
4. Result `m-2` 继续到下一个变体
5. 终于跟规则相符了 `.m-2 { margin: 0.5rem; }`
6. 适用变式转换: `.hover\:m-2:hover { margin: 0.5rem; }`

<a id="creating-custom-variants"></a>

## 创建自定义选项

```ts
variants: [
  // hover: variant
  (matcher) => {
    if (!matcher.startsWith('hover:'))
      return matcher
    return {
      // Remove prefix, pass to next variants/rules
      matcher: matcher.slice(6),
      // Modify the selector
      selector: s => `${s}:hover`,
    }
  },
],
rules: [
  [/^m-(\d)$/, ([, d]) => ({ margin: `${d / 4}rem` })],
]
```

<a id="variant-return-object"></a>

## 变式返回对象

- `matcher` - 前进的加工类名称
- `selector` - 自定义函数 CSS 选择器
- `parent` - 包装工喜欢 `@media`, `@supports`
- `layer` - 指定输出层
- `sort` - 控制订单

<a id="built-in-variants-preset-wind3"></a>

## 内置的变体(预设风向3)

<a id="pseudo-classes"></a>

### 修道课
- `hover:`, `focus:`, `active:`, `visited:`
- `first:`, `last:`, `odd:`, `even:`
- `disabled:`, `checked:`, `required:`
- `focus-within:`, `focus-visible:`

<a id="pseudo-elements"></a>

### 要点
- `before:`, `after:`
- `placeholder:`, `selection:`
- `marker:`, `file:`

<a id="responsive"></a>

### 响应式
- `sm:`, `md:`, `lg:`, `xl:`, `2xl:`
- `lt-sm:` (小于 sm) (中文(简体) ).
- `at-lg:` (仅升)

<a id="dark-mode"></a>

### 黑暗模式
- `dark:` - 基于类的暗模式( 默认)
- `@dark:` - 媒体查询黑暗模式

<a id="grouppeer"></a>

### 分组与同级元素
- `group-hover:`, `group-focus:`
- `peer-checked:`, `peer-focus:`

<a id="container-queries"></a>

### 集装箱查询
- `@container`, `@sm:`, `@md:`

<a id="print"></a>

### 打印样式
- `print:`

<a id="supports"></a>

### 特性支持检测
- `supports-[display:grid]:`

<a id="aria"></a>

### ARIA 属性
- `aria-checked:`, `aria-disabled:`

<a id="data-attributes"></a>

### 数据属性
- `data-[state=open]:`

<a id="dark-mode-configuration"></a>

## 暗模式配置

<a id="class-based-default"></a>

### 基于类( 默认)
```ts
presetWind3({
  dark: 'class'
})
```

```html
<div class="dark:bg-gray-800">
```

Generates: `.dark .dark\:bg-gray-800 { ... }`

<a id="media-query"></a>

### 媒体查询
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

<a id="custom-selectors"></a>

### 自定义选择器
```ts
presetWind3({
  dark: {
    light: '.light-mode',
    dark: '.dark-mode',
  }
})
```

<a id="css-layer-variant"></a>

## CSS  @ layer 变体

支持原生 CSS `@layer`：

```html
<div class="layer-foo:p-4" />
```

Generates:
```css
@layer foo {
  .layer-foo\:p-4 { padding: 1rem; }
}
```

<a id="breakpoint-differences-from-windi-css"></a>

## 与Windi的断点差异 CSS

| Windi CSS | UnoCSS |
|-----------|--------|
| `<sm:p-1` | `lt-sm:p-1` |
| `@lg:p-1` | `at-lg:p-1` |
| `>xl:p-1` | `xl:p-1` |

<a id="media-hover-experimental"></a>

## 媒体浏览器(实验性)

触摸设备上粘滞的地址 :

```html
<div class="@hover-text-red">
```

Generates:
```css
@media (hover: hover) and (pointer: fine) {
  .\@hover-text-red:hover { color: rgb(248 113 113); }
}
```

<!-- 
来源参考：
- https://unocss.dev/config/variants
- https://unocss.dev/presets/wind3
- https://unocss.dev/presets/mini
-->
