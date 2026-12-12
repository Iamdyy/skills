---
name: transformer-compile-class
description: "将多个类编成一个散列类"
---

<a id="transformer-compile-class"></a>

# 变形器编译类

将多个工具类编译成一个较小的散列类 HTML.

<a id="installation"></a>

## 安装

```ts
import { defineConfig, transformerCompileClass } from 'unocss'

export default defineConfig({
  transformers: [
    transformerCompileClass(),
  ],
})
```

<a id="usage"></a>

## 用法

Add `:uno:` 标记编译类的前缀 :

```html
<!-- Before -->
<div class=":uno: text-center sm:text-left">
  <div class=":uno: text-sm font-bold hover:text-red" />
</div>

<!-- After -->
<div class="uno-qlmcrp">
  <div class="uno-0qw2gr" />
</div>
```

<a id="generated-css"></a>

## 生成的 CSS

```css
.uno-qlmcrp {
  text-align: center;
}
.uno-0qw2gr {
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 700;
}
.uno-0qw2gr:hover {
  --un-text-opacity: 1;
  color: rgb(248 113 113 / var(--un-text-opacity));
}
@media (min-width: 640px) {
  .uno-qlmcrp {
    text-align: left;
  }
}
```

<a id="options"></a>

## 选项

```ts
transformerCompileClass({
  // Custom trigger string (default: ':uno:')
  trigger: ':uno:',
  
  // Custom class prefix (default: 'uno-')
  classPrefix: 'uno-',
  
  // Hash function for class names
  hashFn: (str) => /* custom hash */,
  
  // Keep original classes alongside compiled
  keepOriginal: false,
})
```

<a id="use-cases"></a>

## 使用大小写

- **Smaller HTML** - 减少重复类字符串
- **Obfuscation** - 在生产中隐藏工具类名称
- **Performance** - 分析的类属性减少

<a id="eslint-integration"></a>

## ESLint 集成系统

在整个项目中执行编译类使用 :

```json
{
  "rules": {
    "@unocss/enforce-class-compile": "warn"
  }
}
```

本规则:
- 当类属性不是开始时警告 `:uno:`
- 通过添加前缀自动修正

Options:

```json
{
  "rules": {
    "@unocss/enforce-class-compile": ["warn", {
      "prefix": ":uno:",
      "enableFix": true
    }]
  }
}
```

<a id="combining-with-other-transformers"></a>

## 与其他变换器组合

```ts
export default defineConfig({
  transformers: [
    transformerVariantGroup(),  // Process variant groups first
    transformerDirectives(),    // Then directives
    transformerCompileClass(),  // Compile last
  ],
})
```

<!-- 
来源参考：
- https://unocss.dev/transformers/compile-class
-->
