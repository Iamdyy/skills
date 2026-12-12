---
name: unocss-layers-preflights
description: "CSS 层顺序和原始 CSS 注射量"
---

<a id="layers-and-preflights"></a>

# 图层和飞行前

Control CSS 输出顺序并注入全局 CSS.

<a id="layers"></a>

## 层

设定规则层 :

```ts
rules: [
  [/^m-(\d)$/, ([, d]) => ({ margin: `${d / 4}rem` }), { layer: 'utilities' }],
  ['btn', { padding: '4px' }], // default layer
]
```

<a id="layer-ordering"></a>

### 层排序

```ts
layers: {
  'components': -1,
  'default': 1,
  'utilities': 2,
}
```

<a id="import-layers-separately"></a>

### 单独导入图层

```ts
import 'uno:components.css'
import 'uno.css'
import './my-custom.css'
import 'uno:utilities.css'
```

<a id="css-cascade-layers"></a>

### CSS 叠加层

```ts
outputToCssLayers: true

// Or with custom names
outputToCssLayers: {
  cssLayerName: (layer) => {
    if (layer === 'default') return 'utilities'
    if (layer === 'shortcuts') return 'utilities.shortcuts'
  }
}
```

<a id="layer-variants"></a>

## 图层变量

```html
<!-- UnoCSS layer -->
<p class="uno-layer-my-layer:text-xl">

<!-- CSS @layer -->
<p class="layer-my-layer:text-xl">
```

<a id="preflights"></a>

## 基础样式重置

输入原始 CSS  全球范围:

```ts
preflights: [
  {
    getCSS: ({ theme }) => `
      * {
        color: ${theme.colors.gray?.[700] ?? '#333'};
        margin: 0;
      }
    `,
  },
]
```

带有图层 :

```ts
preflights: [
  {
    layer: 'base',
    getCSS: () => `html { font-family: system-ui; }`,
  },
]
```

<a id="preset-wind4-layers"></a>

## 预设风向4 层

| Layer | 说明 | Order |
|-------|-------------|-------|
| `properties` | CSS  @ 财产规则 | -200 |
| `theme` | Theme CSS 变量 | -150 |
| `base` | 重置样式 | -100 |

<!-- 
来源参考：
- https://unocss.dev/config/layers
- https://unocss.dev/config/preflights
-->
