---
name: preset-tagify
description: "使用公用事业作为 HTML 标签名称"
---

<a id="preset-tagify"></a>

# 预设标记

Use CSS 直接作为公用事业 HTML 标记名称。

<a id="installation"></a>

## 安装

```ts
import { defineConfig, presetTagify } from 'unocss'

export default defineConfig({
  presets: [
    presetTagify(),
  ],
})
```

<a id="basic-usage"></a>

## 基本用途

代替:

```html
<span class="text-red">red text</span>
<div class="flex">flexbox</div>
<span class="i-line-md-emoji-grin"></span>
```

直接使用标签名称 :

```html
<text-red>red text</text-red>
<flex>flexbox</flex>
<i-line-md-emoji-grin />
```

工作完全一样!

<a id="with-prefix"></a>

## 带有前缀

```ts
presetTagify({
  prefix: 'un-'
})
```

```html
<!-- Matched -->
<un-flex></un-flex>

<!-- Not matched -->
<flex></flex>
```

<a id="extra-properties"></a>

## 额外属性

Add CSS 匹配标签的属性 :

```ts
presetTagify({
  // Add display: inline-block to icons
  extraProperties: matched => matched.startsWith('i-')
    ? { display: 'inline-block' }
    : {},
})
```

或适用于所有:

```ts
presetTagify({
  extraProperties: { display: 'block' }
})
```

<a id="options"></a>

## 选项

```ts
presetTagify({
  // Tag prefix
  prefix: '',
  
  // Excluded tags (won't be processed)
  excludedTags: ['b', /^h\d+$/, 'table'],
  
  // Extra CSS properties
  extraProperties: {},
  
  // Enable default extractor
  defaultExtractor: true,
})
```

<a id="excluded-tags"></a>

## 排除标记

默认情况下,这些标记被排除在外:
- `b` (bold)
- `h1` through `h6` (headings)
- `table`

添加您自己的内容 :

```ts
presetTagify({
  excludedTags: [
    'b',
    /^h\d+$/,
    'table',
    'article',  // Add custom exclusions
    /^my-/,     // Exclude tags starting with 'my-'
  ],
})
```

<a id="use-cases"></a>

## 使用大小写

- 快速原型制作
- Cleaner HTML 用于简单的页面
- 图标嵌入 : `<i-carbon-sun />`
- 语义类的造型: `<flex-center>`, `<text-red>`

<a id="limitations"></a>

## 限制

- 自定义元素名称必须包含连字符( Q)HTML 光谱)
- 一些框架可能不支持所有自定义元素
- 没有连字符的公用事业需要前缀选项

<!-- 
来源参考：
- https://unocss.dev/presets/tagify
-->
