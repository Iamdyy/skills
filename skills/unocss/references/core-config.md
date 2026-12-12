---
name: unocss-configuration
description: "UnoCSS 配置文件设置和所有配置选项"
---

<a id="unocss-configuration"></a>

# UnoCSS 配置

UnoCSS 是通过您工程根中的专用配置文件来配置的 。

<a id="config-file"></a>

## 配置文件

**Recommended:** 使用专用 `uno.config.ts` 最佳文件数 IDE 支助和 HMR.

```ts
// uno.config.ts
import {
  defineConfig,
  presetAttributify,
  presetIcons,
  presetTypography,
  presetWebFonts,
  presetWind3,
  transformerDirectives,
  transformerVariantGroup
} from 'unocss'

export default defineConfig({
  shortcuts: [
    // ...
  ],
  theme: {
    colors: {
      // ...
    }
  },
  presets: [
    presetWind3(),
    presetAttributify(),
    presetIcons(),
    presetTypography(),
    presetWebFonts({
      fonts: {
        // ...
      },
    }),
  ],
  transformers: [
    transformerDirectives(),
    transformerVariantGroup(),
  ],
})
```

UnoCSS 自动查找 `uno.config.{js,ts,mjs,mts}` or `unocss.config.{js,ts,mjs,mts}` 在项目根中。

<a id="key-configuration-options"></a>

## 密钥配置选项

<a id="rules"></a>

### 规则
Define CSS 工具规则。 以后的条目具有更高的优先级 。

```ts
rules: [
  ['m-1', { margin: '0.25rem' }],
  [/^m-(\d+)$/, ([, d]) => ({ margin: `${d / 4}rem` })],
]
```

<a id="shortcuts"></a>

### 快捷键
将多个规则合并成一个短手.

```ts
shortcuts: {
  'btn': 'py-2 px-4 font-semibold rounded-lg shadow-md',
}
```

<a id="theme"></a>

### 主题
规则之间共享的设计符的主题对象 。

```ts
theme: {
  colors: {
    brand: '#942192',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
  },
}
```

<a id="presets"></a>

### 预设
预定义配置捆绑规则,变体和主题.

```ts
presets: [
  presetWind3(),
  presetIcons(),
]
```

<a id="transformers"></a>

### 变压器
变形源代码支持特殊语法.

```ts
transformers: [
  transformerDirectives(),
  transformerVariantGroup(),
]
```

<a id="processors"></a>

### 处理器
生成的变形 CSS 生成后分层( 变压器后运行)。 见 [核心处理器](core-processors.md).

```ts
processors: [processorLightningCSS({ targets: { chrome: 111 << 16 } })]
```

<a id="variants"></a>

### 变体
具有重写能力的预处理选择器 CSS 输出。

<a id="extractors"></a>

### 提取器
处理源文件并提取工具类名称 。

<a id="preflights"></a>

### 飞行前
输入原始 CSS 在全球。

<a id="layers"></a>

### 层
控制顺序 : CSS 层。默认为 `0`.

```ts
layers: {
  'components': -1,
  'default': 1,
  'utilities': 2,
}
```

<a id="safelist"></a>

### 安全列表
产出中总是包括的公用事业。

```ts
safelist: ['p-1', 'p-2', 'p-3']
```

<a id="blocklist"></a>

### 块列表
总是被排除在外的公用事业。

```ts
blocklist: ['p-1', /^p-[2-4]$/]
```

<a id="content"></a>

### 内容
配置从哪里提取公用事业。

```ts
content: {
  pipeline: {
    include: [/\.(vue|svelte|tsx|html)($|\?)/],
  },
  filesystem: ['src/**/*.php'],
}
```

<a id="separators"></a>

### 分隔符
变量分隔符字符。 默认 : `[':', '-']`

### outputToCssLayers
输出 UnoCSS 层为 CSS 叠加层.

```ts
outputToCssLayers: true
```

<a id="specifying-config-file-location"></a>

## 指定配置文件位置

```ts
// vite.config.ts
import UnoCSS from 'unocss/vite'

export default defineConfig({
  plugins: [
    UnoCSS({
      configFile: '../my-uno.config.ts',
    }),
  ],
})
```

<!-- 
来源参考：
- https://unocss.dev/guide/config-file
- https://unocss.dev/config/
-->
