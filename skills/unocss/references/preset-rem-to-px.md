---
name: preset-rem-to-px
description: "将公用设施中的 rem 单位转换为 px"
---

<a id="preset-rem-to-px"></a>

# 预设重置到 Px

Converts `rem` 单位改为 `px` 在产生的公用事业中。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetRemToPx, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetRemToPx(),
  ],
})
```

<a id="what-it-does"></a>

## 它会做什么

将所有雷姆值转换为 px :

```html
<div class="p-4">
```

不预设 :
```css
.p-4 { padding: 1rem; }
```

带有预设 :
```css
.p-4 { padding: 16px; }
```

<a id="use-cases"></a>

## 使用大小写

- 需要像素-完美设计的项目
- rem不起作用的环境
- 与以像素为基础的设计系统的一致性
- 电子邮件模板( 更好的兼容性)

<a id="options"></a>

## 选项

```ts
presetRemToPx({
  // Base font size for conversion (default: 16)
  baseFontSize: 16,
})
```

自定义基础 :

```ts
presetRemToPx({
  baseFontSize: 14, // 1rem = 14px
})
```

<a id="with-preset-wind4"></a>

## 带有预设风向4

**Note:** `presetRemToPx` 无需使用 `preset-wind4`。使用内置处理器代替:

```ts
import { createRemToPxProcessor } from '@unocss/preset-wind4/utils'

export default defineConfig({
  presets: [
    presetWind4({
      preflights: {
        theme: {
          process: createRemToPxProcessor(),
        }
      },
    }),
  ],
  // Also apply to utilities
  postprocess: [createRemToPxProcessor()],
})
```

<a id="important-notes"></a>

## 重要说明

- 顺序事项: 生成雷姆值的预设后的位置
- 以雷姆单位覆盖所有公用事业
- Rem 中的主题值也被转换

<!-- 
来源参考：
- https://unocss.dev/presets/rem-to-px
- https://unocss.dev/presets/wind4
-->
