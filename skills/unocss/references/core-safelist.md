---
name: unocss-safelist-blocklist
description: "强 力 包括或不包括特定公用事业"
---

<a id="safelist-and-blocklist"></a>

# 安全名单和封锁名单

控制哪些公用事业总是被包括在内或排除在外。

<a id="safelist"></a>

## 允许列表

无论发现什么,公用事业总是包括:

```ts
export default defineConfig({
  safelist: [
    'p-1', 'p-2', 'p-3',
    // Dynamic generation
    ...Array.from({ length: 4 }, (_, i) => `p-${i + 1}`),
  ],
})
```

<a id="function-form"></a>

### 函数表单

```ts
safelist: [
  'p-1',
  () => ['m-1', 'm-2'],
  (context) => {
    const colors = Object.keys(context.theme.colors || {})
    return colors.map(c => `bg-${c}-500`)
  },
]
```

<a id="common-use-cases"></a>

### 常见使用案例

```ts
safelist: [
  // Dynamic colors from CMS
  () => ['primary', 'secondary'].flatMap(c => [
    `bg-${c}`, `text-${c}`, `border-${c}`,
  ]),
  
  // Component variants
  () => {
    const variants = ['primary', 'danger']
    const sizes = ['sm', 'md', 'lg']
    return variants.flatMap(v => sizes.map(s => `btn-${v}-${s}`))
  },
]
```

<a id="blocklist"></a>

## 阻止列表

公用事业从未生成。 除了排除假阳性外, 块列表会执行一个单一的条形语法, 跨越一个代码库( 例如块) `border` and `border-1` 所以每个人都写 `b`),保留 CSS 最小输出。 组合到 `@unocss/eslint-plugin` 在开发过程中显示屏蔽信息——如果没有屏蔽信息,屏蔽的公用设施就静悄悄地放下。

<a id="matcher-types"></a>

### 匹配类型

三种火柴类型,每一种可选地用一个包起来 `[matcher, meta]` tuple:

```ts
type BlocklistValue = string | RegExp | ((selector: string) => boolean | null | undefined)
type BlocklistRule = BlocklistValue | [BlocklistValue, BlocklistMeta]

interface BlocklistMeta {
  message?: string | ((selector: string) => string)
}
```

```ts
blocklist: [
  'p-1',                       // string: exact match
  /^p-[2-4]$/,                 // RegExp: pattern match (.test())
  s => s.endsWith('px'),       // function: returns truthy to block
]
```

<a id="messages"></a>

### 消息

A `message` (静态或回调接收匹配选择器)解释一个工具被屏蔽的原因:

```ts
blocklist: [
  [/^border$/, { message: 'use shorter "b"' }],
  // dynamic message from the blocked selector
  [/^border(?:-[btrlxy])?$/, {
    message: v => `use shorter "${v.replace(/^border/, 'b')}"`,
  }],
]
```

With `@unocss/eslint-plugin` 此处显示为 `"border" is in blocklist: use shorter "b"`.

<a id="variant-awareness"></a>

### 变式意识

块列表检查选择器 **变体剥离前后** — blocking `p-1` ưμ㼯A `hover:p-1`, `md:p-1`, `dark:p-1`。不要计算图案中的变体前缀。

<a id="merging"></a>

### 合并

来自所有预设和用户配置的块列表数组 **merged** 被任何源源屏蔽的功能仍然被屏蔽 。

<a id="common-patterns"></a>

### 常见模式

```ts
blocklist: [
  // enforce shorter aliases
  [/^flex-grow$/, { message: 'use shorter "grow"' }],

  // restrict to design system tokens via negative lookahead
  // (\$ allows CSS var references like font-$myVar to pass)
  [new RegExp(`^font-(?!(?:${Object.keys(theme.fontFamily).join('|')}|\\$)$).+$`), {
    message: 'use design system font families',
  }],

  // force separate utilities over slash opacity (better reuse, smaller bundle)
  [/^(c|bg)-.+\/\d+$/, { message: 'use "bg-red bg-op-50" instead of slash notation' }],

  // decompose shorthands: "size-4" → "w-4 h-4"
  [/^size-(.+)$/, {
    message: v => `use "w-${v.match(/^size-(.+)$/)?.[1]} h-${v.match(/^size-(.+)$/)?.[1]}"`,
  }],
]
```

<a id="safelist-vs-blocklist"></a>

## 安全列表对屏蔽列表

| Feature | Safelist | Blocklist |
|---------|----------|-----------|
| 用途 | 总是包含 | 总是排除 |
| Strings | ✅ | ✅ |
| Regex | ❌ | ✅ |
| Functions | ✅ | QQ( 返回真实到屏蔽) |
| Messages | ❌ | ✅ |

**Note:** 如果两个功能都存在, 封面列表将获胜 。

<a id="best-practice"></a>

## 最佳做法

将静态映射置于安全列表之上:

```ts
// Better: UnoCSS extracts automatically
const sizes = {
  sm: 'text-sm p-2',
  md: 'text-base p-4',
}

// Avoid: Large safelist
safelist: ['text-sm', 'text-base', 'p-2', 'p-4']
```

<!-- 
来源参考：
- https://unocss.dev/config/safelist
- https://unocss.dev/guide/extracting
-->
