---
name: transformer-directives
description: "CSS 指令 : @ apply, @ screen, 主题 () 和图标 ()"
---

<a id="transformer-directives"></a>

# 变形器指令

Enables `@apply`, `@screen`, `theme()`, and `icon()` 指令中的 CSS.

<a id="installation"></a>

## 安装

```ts
import { defineConfig, transformerDirectives } from 'unocss'

export default defineConfig({
  transformers: [
    transformerDirectives(),
  ],
})
```

<a id="apply"></a>

## @ apply (帮助) @ option

应用工具类到 CSS:

```css
.custom-btn {
  @apply py-2 px-4 font-semibold rounded-lg;
}

/* With variants - use quotes */
.custom-btn {
  @apply 'hover:bg-blue-600 focus:ring-2';
}
```

<a id="css-custom-property-alternative"></a>

### CSS  自定义属性选项

为香草 CSS 兼容性 :

```css
.custom-div {
  --at-apply: text-center my-0 font-medium;
}
```

支持的别名 : `--at-apply`, `--uno-apply`, `--uno`

配置别名 :

```ts
transformerDirectives({
  applyVariable: ['--at-apply', '--uno-apply', '--uno'],
  // or disable: applyVariable: false
})
```

<a id="screen"></a>

## @ 屏幕@ label

创建断点媒体查询 :

```css
.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}

@screen sm {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@screen lg {
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

<a id="breakpoint-variants"></a>

### 断点变量

```css
/* Less than breakpoint */
@screen lt-sm {
  .item { display: none; }
}

/* At specific breakpoint only */
@screen at-md {
  .item { width: 50%; }
}
```

<a id="theme"></a>

## 主题( )

访问主题值 : CSS:

```css
.btn-blue {
  background-color: theme('colors.blue.500');
  padding: theme('spacing.4');
  border-radius: theme('borderRadius.lg');
}
```

在您的主题配置中标记路径。 在规则条件下工作 :

```css
@media (min-width: theme('breakpoints.md')) {
  .btn-blue {
    background-color: theme('colors.blue.500');
  }
}
```

<a id="icon"></a>

## 图标()

将图标工具转换为 SVG (需要预设角数):

```css
.icon-sun {
  background-image: icon('i-carbon-sun');
}

/* With custom color */
.icon-moon {
  background-image: icon('i-carbon-moon', '#fff');
}

/* Using theme color */
.icon-alert {
  background-image: icon('i-carbon-warning', 'theme("colors.red.500")');
}
```

<a id="complete-example"></a>

## 完整示例

```css
.card {
  @apply rounded-lg shadow-md p-4;
  background-color: theme('colors.white');
}

.card-header {
  @apply 'font-bold text-lg border-b';
  padding-bottom: theme('spacing.2');
}

@screen md {
  .card {
    @apply flex gap-4;
  }
}

.card-icon {
  background-image: icon('i-carbon-document');
  @apply w-6 h-6;
}
```

<!-- 
来源参考：
- https://unocss.dev/transformers/directives
-->
