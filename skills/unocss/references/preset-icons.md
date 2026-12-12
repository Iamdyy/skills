---
name: preset-icons
description: "Pure CSS 图标与任何图标集"
---

<a id="preset-icons"></a>

# 预设图标

使用任何图标作为纯度 CSS 班级,由Iconify提供动力。

<a id="installation"></a>

## 安装

```bash
pnpm add -D @unocss/preset-icons @iconify-json/[collection-name]
```

Example: `@iconify-json/mdi` 用于材料设计图标, `@iconify-json/carbon` 用于碳图标。

```ts
import { defineConfig, presetIcons } from 'unocss'

export default defineConfig({
  presets: [
    presetIcons(),
  ],
})
```

<a id="usage"></a>

## 用法

两项命名公约:
- `<prefix><collection>-<icon>` → `i-ph-anchor-simple-thin`
- `<prefix><collection>:<icon>` → `i-ph:anchor-simple-thin`

```html
<!-- Phosphor anchor icon -->
<div class="i-ph-anchor-simple-thin" />

<!-- Material Design alarm with color -->
<div class="i-mdi-alarm text-orange-400" />

<!-- Large Vue logo -->
<div class="i-logos-vue text-3xl" />

<!-- Dynamic: Sun in light mode, Moon in dark -->
<button class="i-carbon-sun dark:i-carbon-moon" />

<!-- Hover effect -->
<div class="i-twemoji-grinning-face-with-smiling-eyes hover:i-twemoji-face-with-tears-of-joy" />
```

浏览图标 : [icones.js翻译:](https://icones.js.org/) or [Iconify](https://icon-sets.iconify.design/).

<a id="icon-modes"></a>

## 图标模式

图标自动选择 `mask` (单色)和 `background-img` (colorful).

<a id="force-specific-mode"></a>

### 强制特定模式

- `?mask` - 装成面罩(颜色为: `currentColor`)
- `?bg` - 作为背景图像的渲染(保留原始颜色)

```html
<!-- Original with colors -->
<div class="i-vscode-icons:file-type-light-pnpm" />

<!-- Force mask mode, apply custom color -->
<div class="i-vscode-icons:file-type-light-pnpm?mask text-red-300" />
```

<a id="options"></a>

## 选项

```ts
presetIcons({
  scale: 1.2,              // Scale relative to font size
  prefix: 'i-',            // Class prefix (default)
  mode: 'auto',            // 'auto' | 'mask' | 'bg'
  extraProperties: {
    'display': 'inline-block',
    'vertical-align': 'middle',
  },
  warn: true,              // Warn on missing icons
  autoInstall: true,       // Auto-install missing icon sets
  cdn: 'https://esm.sh/',  // CDN for browser usage
})
```

<a id="custom-icon-collections"></a>

## 自定义图标收藏

<a id="inline-svgs"></a>

### 内置 SVG

```ts
presetIcons({
  collections: {
    custom: {
      circle: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"></circle></svg>',
    },
  }
})
```

Usage: `<span class="i-custom:circle"></span>`

<a id="file-system-loader"></a>

### 文件系统加载器

```ts
import { FileSystemIconLoader } from '@iconify/utils/lib/loader/node-loaders'

presetIcons({
  collections: {
    'my-icons': FileSystemIconLoader(
      './assets/icons',
      svg => svg.replace(/#fff/, 'currentColor')
    ),
  }
})
```

<a id="dynamic-import-browser"></a>

### 动态导入( 浏览器)

```ts
import presetIcons from '@unocss/preset-icons/browser'

presetIcons({
  collections: {
    carbon: () => import('@iconify-json/carbon/icons.json').then(i => i.default),
  }
})
```

<a id="icon-customization"></a>

## 图标自定义

```ts
presetIcons({
  customizations: {
    // Transform SVG
    transform(svg, collection, icon) {
      return svg.replace(/#fff/, 'currentColor')
    },
    // Global sizing
    customize(props) {
      props.width = '2em'
      props.height = '2em'
      return props
    },
    // Per-collection
    iconCustomizer(collection, icon, props) {
      if (collection === 'mdi') {
        props.width = '2em'
      }
    }
  }
})
```

<a id="css-directive"></a>

## CSS 指令

Use `icon()` 输入 CSS (需要变压器-方向):

```css
.icon {
  background-image: icon('i-carbon-sun');
}
.icon-colored {
  background-image: icon('i-carbon-moon', '#fff');
}
```

<a id="accessibility"></a>

## 无障碍

```html
<!-- With label -->
<a href="/profile" aria-label="Profile" class="i-ph:user-duotone"></a>

<!-- Decorative -->
<a href="/profile">
  <span aria-hidden="true" class="i-ph:user-duotone"></span>
  My Profile
</a>
```

<!-- 
来源参考：
- https://unocss.dev/presets/icons
-->
