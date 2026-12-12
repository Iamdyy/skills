---
name: transformer-variant-group
description: "组合带有共同前缀的公用事业的简称"
---

<a id="transformer-variant-group"></a>

# 变形器变换组

启用带有常见前缀的组合工具的简写语法 。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, transformerVariantGroup } from 'unocss'

export default defineConfig({
  transformers: [
    transformerVariantGroup(),
  ],
})
```

<a id="usage"></a>

## 用法

用括号将多个公用事业归入一个变体前缀:

```html
<!-- Before transformation -->
<div class="hover:(bg-gray-400 font-medium) font-(light mono)" />

<!-- After transformation -->
<div class="hover:bg-gray-400 hover:font-medium font-light font-mono" />
```

<a id="examples"></a>

## 示例

<a id="hover-states"></a>

### B. 协助国

```html
<button class="hover:(bg-blue-600 text-white scale-105)">
  Hover me
</button>
```

扩展至: `hover:bg-blue-600 hover:text-white hover:scale-105`

<a id="dark-mode"></a>

### 黑暗模式

```html
<div class="dark:(bg-gray-800 text-white)">
  Dark content
</div>
```

扩展至: `dark:bg-gray-800 dark:text-white`

<a id="responsive"></a>

### 响应式

```html
<div class="md:(flex items-center gap-4)">
  Responsive flex
</div>
```

扩展至: `md:flex md:items-center md:gap-4`

<a id="nested-groups"></a>

### 嵌入组

```html
<div class="lg:hover:(bg-blue-500 text-white)">
  Large screen hover
</div>
```

扩展至: `lg:hover:bg-blue-500 lg:hover:text-white`

<a id="multiple-prefixes"></a>

### 多个前缀

```html
<div class="text-(sm gray-600) font-(medium mono)">
  Styled text
</div>
```

扩展至: `text-sm text-gray-600 font-medium font-mono`

<a id="key-points"></a>

## 要点

- 使用括号 `()` 改为集团公用事业
- 前缀适用于组内的所有公用事业
- 可与任何变体(hover, 暗色, 应答等)结合.
- 支持 Nesting 键盘
- 阶级属性和其他提取来源方面的工作

<!-- 
来源参考：
- https://unocss.dev/transformers/variant-group
-->
