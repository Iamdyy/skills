---
name: unocss-nuxt-integration
description: "用于 Nuxt 应用程序的 UnoCSS 模块"
---

<a id="unocss-nuxt-integration"></a>

# UnoCSS 纳克斯特整合

UnoCSS的官方Nuxt模块.

<a id="installation"></a>

## 安装

```bash
pnpm add -D unocss @unocss/nuxt
```

添加到 Nuxt 配置 :

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: [
    '@unocss/nuxt',
  ],
})
```

创建配置文件 :

```ts
// uno.config.ts
import { defineConfig, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
  ],
})
```

**Note:** The `uno.css` 条目由模块自动注入。

<a id="support-status"></a>

## 支助状况

| 构建工具 | Nuxt 2 | 努克斯特桥 | Nuxt 3 |
|------------|--------|-------------|--------|
| 网络包装 Dev | ✅ | ✅ | 🚧 |
| Webpack 构建 | ✅ | ✅ | ✅ |
| 维特·德夫 | - | ✅ | ✅ |
| 虚拟构建 | - | ✅ | ✅ |

<a id="configuration"></a>

## 配置

<a id="using-unoconfigts-recommended"></a>

### 使用 uno 。config.ts (Recommended)

最佳使用专用配置文件 IDE 支持:

```ts
// uno.config.ts
import { defineConfig, presetWind3, presetIcons } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetIcons(),
  ],
  shortcuts: {
    'btn': 'py-2 px-4 font-semibold rounded-lg',
  },
})
```

<a id="nuxt-layers-support"></a>

### Nuxt 图层支持

启用 Nuxt 层的自动配置合并 :

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  unocss: {
    nuxtLayers: true,
  },
})
```

然后在你的根配置中:

```ts
// uno.config.ts
import config from './.nuxt/uno.config.mjs'

export default config
```

或扩展合并的配置 :

```ts
// uno.config.ts
import { mergeConfigs } from '@unocss/core'
import config from './.nuxt/uno.config.mjs'

export default mergeConfigs([config, {
  // Your overrides
  shortcuts: {
    'custom': 'text-red-500',
  },
}])
```

<a id="common-setup-example"></a>

## 常见设置示例

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: [
    '@unocss/nuxt',
  ],
})
```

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
  transformerVariantGroup,
} from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetAttributify(),
    presetIcons({
      scale: 1.2,
    }),
    presetTypography(),
    presetWebFonts({
      fonts: {
        sans: 'DM Sans',
        mono: 'DM Mono',
      },
    }),
  ],
  transformers: [
    transformerDirectives(),
    transformerVariantGroup(),
  ],
  shortcuts: [
    ['btn', 'px-4 py-1 rounded inline-block bg-teal-600 text-white cursor-pointer hover:bg-teal-700 disabled:cursor-default disabled:bg-gray-600 disabled:opacity-50'],
  ],
})
```

<a id="usage-in-components"></a>

## 组件使用量

```vue
<template>
  <div class="p-4 text-center">
    <h1 class="text-3xl font-bold text-blue-600">
      Hello UnoCSS!
    </h1>
    <button class="btn mt-4">
      Click me
    </button>
  </div>
</template>
```

以编解模式 :

```vue
<template>
  <div p="4" text="center">
    <h1 text="3xl blue-600" font="bold">
      Hello UnoCSS!
    </h1>
  </div>
</template>
```

<a id="inspector"></a>

## 检查器

正在开发中,访问 `/_nuxt/__unocss` 进入UnoCSS的检查员。

<a id="key-differences-from-vite"></a>

## 与 Vite 的密钥差异

- 无需导入 `virtual:uno.css` - 自动注射
- 配置文件的发现同样有效
- 所有可用的 Vite 插件特性
- 将可用的 Nuxt 层配置合并

<!-- 
来源参考：
- https://unocss.dev/integrations/nuxt
-->
