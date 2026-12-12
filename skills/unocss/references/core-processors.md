---
name: unocss-processors
description: "生成的变形 CSS 生成后层"
---

<a id="processors"></a>

# 处理器

处理器是转换生成的钩子 CSS。与变压器不同(在*提取前修改源代码 *),处理器运行 *在*UnoCSS生成其 CSS 层。

<a id="define-a-processor"></a>

## 定义处理器

处理器接收 CSS  对一层并返回 CSS 。同步或同步结果得到支持。

```ts
import type { CSSProcessor } from '@unocss/core'
import { defineConfig } from 'unocss'

const banner: CSSProcessor = {
  name: 'add-banner',
  order: 10,
  process(css, { layer, envMode }) {
    if (envMode !== 'build')
      return css
    return `/* generated layer: ${layer} */\n${css}`
  },
}

export default defineConfig({
  processors: [banner],
})
```

<a id="processing-flow"></a>

## 处理流程

对于每一个不空 CSS 层 :

1. 生成原始图层 CSS (飞行前+任何) CSS 层 wrapper/marker).
2. 排序处理器 `order` 升( 默认) `0`; 下行先行).
3. 按顺序通过每个处理器传递层——一个输出为下一个输入.
4. 缓存已处理的层,通过 `getLayer()`, `getLayers()`, and `css`.

层可以同时处理,因此处理器不得依赖跨层共享的可变状态。 `setLayer()` 更改一个图层, 它的回调会得到未处理的原始 CSS 和 UnoCSS 重新运行整个链条( 防止双重处理) 。 抛出的错误生成失败 。

<a id="context"></a>

## 上下文

```ts
interface CSSProcessorContext<Theme extends object = object> {
  layer: string           // current generated layer name
  theme: Theme            // resolved UnoCSS theme
  envMode: 'dev' | 'build'
}
```

来自预设和用户配置的处理器被合并; 处理器 `name` 脱衣舞团重复。

<a id="lightning-css-processor"></a>

## Lightning CSS 处理器

`@unocss/processor-lightningcss` 运行每层 [Lightning CSS](https://lightningcss.dev/) 用于简化、编译现代语法,并为浏览器目标应用兼容性转换。 Node.js 只在节点外,它警告过一次,然后返回 CSS 不变。

```ts
import processorLightningCSS from '@unocss/processor-lightningcss'
import { defineConfig } from 'unocss'

export default defineConfig({
  processors: [
    processorLightningCSS({
      targets: {
        chrome: 111 << 16,
        safari: 15 << 16,
      },
    }),
  ],
})
```

接受闪电 CSS `TransformOptions` except `code`/`filename` (UnoCSS每层提供这些;层名成为文件名,例如. `utilities.css`).

- `minify` —— 默认为何时 `envMode` is `build`关闭在 `dev`; 明确设置以覆盖。
- `targets` ——应用兼容性转换的控件.

<!--
来源参考：
- https://unocss.dev/config/processors
- https://unocss.dev/processors/lightningcss
-->
