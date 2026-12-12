---
name: unocss-extracting
description: "UnoCSS 如何从源代码中提取公用设备"
---

<a id="extracting"></a>

# 提取

UnoCSS 搜索您的代码库中的工具用法并生成 CSS 点播。

<a id="content-sources"></a>

## 内容来源

<a id="pipeline-extraction-vitewebpack"></a>

### 管道萃取器Vite/Webpack)

效率最高 -- -- 从建设工具管道中提取。

**默认文件类型 :** `.jsx`, `.tsx`, `.vue`, `.md`, `.html`, `.svelte`, `.astro`, `.marko`

**默认未包含 :** `.js`, `.ts`

```ts
export default defineConfig({
  content: {
    pipeline: {
      include: [
        /\.(vue|svelte|[jt]sx|mdx?|astro|html)($|\?)/,
        'src/**/*.{js,ts}', // Add js/ts
      ],
    },
  },
})
```

<a id="filesystem-extraction"></a>

### 文件系统提取

对于未在构建中的文件 :

```ts
export default defineConfig({
  content: {
    filesystem: [
      'src/**/*.php',
      'public/*.html',
    ],
  },
})
```

<a id="inline-text-extraction"></a>

### 内置文本提取

```ts
export default defineConfig({
  content: {
    inline: [
      '<div class="p-4 text-red">Some text</div>',
      async () => (await fetch('https://example.com')).text(),
    ],
  },
})
```

<a id="magic-comments"></a>

## 魔法评论

<a id="unocss-include"></a>

### @ unocs- 包括

强制扫描文件 :

```ts
// @unocss-include
export const classes = {
  active: 'bg-primary text-white',
}
```

<a id="unocss-ignore"></a>

### @unocs-ignore (英语).

跳过整个文件 :

```ts
// @unocss-ignore
```

<a id="unocss-skip-start--unocss-skip-end"></a>

### @unocss-skip-start / @unocss-skip-end 页面存档备份,存于互联网档案馆 @unocss-skip-end

跳过特定块 :

```html
<p class="text-green">Extracted</p>
<!-- @unocss-skip-start -->
<p class="text-red">NOT extracted</p>
<!-- @unocss-skip-end -->
```

<a id="limitations"></a>

## 限制

UnoCSS 工作地点为 **构建时间** - 动态课不起作用:

```html
<!-- Won't work! -->
<div class="p-${size}"></div>
```

<a id="solutions"></a>

### 解决方案

**1. Safelist** - 遗传前已知值:

```ts
safelist: ['p-1', 'p-2', 'p-3', 'p-4']
```

**2. 静态制图** - 静态列出组合:

```ts
const colors = {
  red: 'text-red border-red',
  blue: 'text-blue border-blue',
}
```

**3. Runtime** - Use `@unocss/runtime` 用于真正的运行时代。

<a id="custom-extractors"></a>

## 自定义提取器

```ts
extractors: [
  {
    name: 'my-extractor',
    extract({ code }) {
      return code.match(/class:[\w-]+/g) || []
    },
  },
]
```

<!-- 
来源参考：
- https://unocss.dev/guide/extracting
-->
