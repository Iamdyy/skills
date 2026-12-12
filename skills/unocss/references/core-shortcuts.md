---
name: unocss-shortcuts
description: "将多功能规则合并为单个短手类"
---

<a id="unocss-shortcuts"></a>

# UnoCSS 快捷键

快捷键将多个规则合并成一个短手字,灵感来自Windi CSS.

<a id="static-shortcuts"></a>

## 静态快捷键

定义为对象映射工具组合的快捷键名称 :

```ts
shortcuts: {
  // Multiple utilities combined
  'btn': 'py-2 px-4 font-semibold rounded-lg shadow-md',
  'btn-green': 'text-white bg-green-500 hover:bg-green-700',
  // Single utility alias
  'red': 'text-red-100',
}
```

Usage:
```html
<button class="btn btn-green">Click me</button>
```

<a id="dynamic-shortcuts"></a>

## 动态快捷键

使用具有函数的 RegExp 匹配器, 类似于动态规则 :

```ts
shortcuts: [
  // Static shortcuts can be in array too
  {
    btn: 'py-2 px-4 font-semibold rounded-lg shadow-md',
  },
  // Dynamic shortcut
  [/^btn-(.*)$/, ([, c]) => `bg-${c}-400 text-${c}-100 py-2 px-4 rounded-lg`],
]
```

现在 `btn-green` 和 `btn-red` 会生成：

```css
.btn-green {
  padding: 0.5rem 1rem;
  --un-bg-opacity: 1;
  background-color: rgb(74 222 128 / var(--un-bg-opacity));
  border-radius: 0.5rem;
  --un-text-opacity: 1;
  color: rgb(220 252 231 / var(--un-text-opacity));
}
```

<a id="accessing-theme-in-shortcuts"></a>

## 在快捷键中访问主题

动态快捷键接收有主题访问的上下文 :

```ts
shortcuts: [
  [/^badge-(.*)$/, ([, c], { theme }) => {
    if (Object.keys(theme.colors).includes(c))
      return `bg-${c}4:10 text-${c}5 rounded`
  }],
]
```

<a id="shortcuts-layer"></a>

## 快捷键图层

快捷键是输出到 `shortcuts` 默认的层。配置方式为 :

```ts
shortcutsLayer: 'my-shortcuts-layer'
```

<a id="key-points"></a>

## 要点

- 以后的快捷键优先级更高
- 快捷键可以引用其他快捷键
- 动态快捷键像动态规则一样工作
- 快捷键在构建时扩展,而非运行时
- 所有变体都使用快捷键( A)`hover:btn`, `dark:btn`, etc.)

<!-- 
来源参考：
- https://unocss.dev/config/shortcuts
-->
