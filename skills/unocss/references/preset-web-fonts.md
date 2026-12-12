---
name: preset-web-fonts
description: "简单 Google 字体和其他网络字体集成"
---

<a id="preset-web-fonts"></a>

# 预设的网络字体

方便使用来自Google Fonts和其他供应商的网页字体.

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetWebFonts, presetWind3 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetWebFonts({
      provider: 'google',
      fonts: {
        sans: 'Roboto',
        mono: 'Fira Code',
      },
    }),
  ],
})
```

<a id="providers"></a>

## 提供方

- `google` - Google 字体( 默认)
- `bunny` - 方便隐私的替代办法
- `fontshare` - 质量字体由 ITF
- `fontsource` - 自办的开源字体
- `coollabs` - 方便隐私的即时替代
- `none` - 作为系统字体处理

<a id="font-configuration"></a>

## 字体配置

```ts
fonts: {
  // Simple
  sans: 'Roboto',
  
  // Multiple (fallback)
  mono: ['Fira Code', 'Fira Mono:400,700'],
  
  // Detailed
  lato: [
    {
      name: 'Lato',
      weights: ['400', '700'],
      italic: true,
    },
    {
      name: 'sans-serif',
      provider: 'none',
    },
  ],
}
```

<a id="usage"></a>

## 用法

```html
<p class="font-sans">Roboto</p>
<code class="font-mono">Fira Code</code>
```

<a id="local-fonts"></a>

## 本地字体

自主机字体 :

```ts
import { createLocalFontProcessor } from '@unocss/preset-web-fonts/local'

presetWebFonts({
  provider: 'none',
  fonts: { sans: 'Roboto' },
  processors: createLocalFontProcessor({
    cacheDir: 'node_modules/.cache/unocss/fonts',
    fontAssetsDir: 'public/assets/fonts',
    fontServeBaseUrl: '/assets/fonts',
  })
})
```

<a id="emit-fonts-to-build-output"></a>

### 发送字体以构建输出

In CI 或第一个构建, 字体下载到 `public` 可能达不到 `dist` 在建构完成前。使用 `onDownload` 调用以收集字体并将其作为 Vite 资产发出 :

```ts
// vite.config.ts
import { createLocalFontProcessor } from '@unocss/preset-web-fonts/local'

const emittedFonts = new Map()

export const fontProcessor = createLocalFontProcessor({
  onDownload(filename, buf) {
    emittedFonts.set(filename, buf)
  },
})

export default defineConfig({
  plugins: [
    UnoCSS(),
    {
      name: 'unocss:font-emit',
      apply: 'build',
      generateBundle() {
        for (const [filename, source] of emittedFonts)
          this.emitFile({ type: 'asset', fileName: `assets/fonts/${filename}`, source })
        emittedFonts.clear()
      },
    },
  ],
})
```

那就通过吧 `fontProcessor` to `presetWebFonts({ processors: [fontProcessor] })` in `uno.config.ts`.

<!-- 
来源参考：
- https://unocss.dev/presets/web-fonts
-->
