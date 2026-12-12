---
name: vite-rolldown
description: "变压器和氧化变压器迁移"
---

<a id="rolldown-migration-vite-8"></a>

# 递减移徙(第8次)

Vite 8 取代 sebuild + rollup 改为 [Rolldown](https://rolldown.rs/) (Rust 捆绑工)和 [Oxc](https://oxc.rs/) (Rust transformer/minifier).

<a id="what-changed"></a>

## 改变了什么

| 在(第7版)之前 | 之后( Vite 8) : |
|-----------------|----------------|
| 兴建( E)dev/JS (转换) | Oxc 变形器 |
| 建造( 预捆绑) | Rolldown |
| 兴建( E)CSS 缩略语) | Lightning CSS (默认) |
| 卷起(制作) | Rolldown |
| `build.rollupOptions` | `build.rolldownOptions` |
| `worker.rollupOptions` | `worker.rolldownOptions` |
| `optimizeDeps.esbuildOptions` | `optimizeDeps.rolldownOptions` |
| `esbuild` 选项 | `oxc` 选项 |

<a id="backward-compatibility-auto-conversion"></a>

## 后向兼容性( 自动转换)

旧的选项是 **已贬值但仍在工作** ——维特在内部转换它们:

- `esbuild` → `oxc`
- `build.rollupOptions` → `build.rolldownOptions` (alias)
- `optimizeDeps.esbuildOptions` → `optimizeDeps.rolldownOptions`

移到新名称; compat shims 将在未来的主修中被删除。 从中读取转换的值 。 `configResolved` hook (`config.oxc`, `config.optimizeDeps.rolldownOptions`).

<a id="default-browser-target-change"></a>

## 默认浏览器目标更改

`build.target` / `'baseline-widely-available'` 移动到较新版本(Baseline Widely Abbased as 2026-01-01):

- Chrome 107 — 111, Edge 107 — 111, Firefox 104 — 114, Safari 16.0 — 16.4
- 决定: `['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4']`
- 默认值 `--minify` 现在 `oxc` (was `esbuild`)

<a id="config-migration"></a>

## 配置迁移

### rollupOptions → rolldownOptions

```ts
export default defineConfig({
  build: {
    rolldownOptions: {  // was rollupOptions
      external: ['vue'],
      output: { globals: { vue: 'Vue' } },
    },
  },
})
```

更喜欢顶级 [`input`](../references/core-config.md) 选项结束 `build.rolldownOptions.input` - 它也适用于 dev 。

<a id="esbuild--oxc"></a>

### 建 构 ・ 牛 c

```ts
export default defineConfig({
  oxc: {  // was esbuild
    jsx: {
      runtime: 'classic',
      pragma: 'h',
      pragmaFrag: 'Fragment',
    },
  },
})
```

`esbuild.jsxFactory`→`oxc.jsx.pragma`, `jsxFragment`→`oxc.jsx.pragmaFrag`, `jsx: 'transform'`→`oxc.jsx: { runtime: 'classic' }`, `jsx: 'automatic'`→`{ runtime: 'automatic' }`. `esbuild.banner`/`footer` 没有等效的 — 使用自定义插件 `transform` hook.

<a id="jsx-configuration"></a>

### JSX 配置

```ts
export default defineConfig({
  oxc: {
    jsx: {
      runtime: 'automatic',  // or 'classic'
      importSource: 'react', // for automatic runtime
    },
    jsxInject: `import React from 'react'`,  // auto-inject
  },
})
```

<a id="custom-transform-targets"></a>

### 自定义变形目标

```ts
export default defineConfig({
  oxc: {
    include: ['**/*.ts', '**/*.tsx'],
    exclude: ['node_modules/**'],
  },
})
```

<a id="notable-breaking-changes"></a>

## 可注意的中断更改

- **`build()` throws `BundleError`** (JS API): typed `Error & { errors?: RolldownError[] }`。通过 `e.errors`.
- **`build.rollupOptions.output.manualChunks`**: 对象窗体已删除, 函数窗体已贬值。 使用 Rolldown 的 [`codeSplitting`](https://rolldown.rs/reference/OutputOptions.codeSplitting).
- **`build.rollupOptions.watch.chokidar`** removed → `build.rolldownOptions.watch.watcher`.
- **`resolve.alias[].customResolver`** 已贬值 + 使用带有自定义插件 `resolveId` 钩子和 `enforce: 'pre'`.
- **`build.commonjsOptions`** 现在不是了。
- **`require` 呼吁外部化模块** 保存为 `require`转换为 `import`,使用再出口的 `esmExternalRequirePlugin`.
- **`import.meta.hot.accept(url)`** 不再接受一个 URL - 通过一个身份证明。
- 不支持滚动:输出格式 `'system'`/`'amd'`, `shouldTransformCachedModule`, `resolveImportMeta`, `renderDynamicImport`, `resolveFileUrl` hooks.
- Oxc 尚未支持原装降压器 – 使用 `@rolldown/plugin-babel` or `@rollup/plugin-swc` 作为工作。

<a id="detecting-rolldown-powered-vite"></a>

## 探测自下而上的力量Vite

```ts
buildStart() {
  // only defined on Vite 8+ (Rolldown)
  if (this.meta.rolldownVersion) { /* ... */ }
}
```

还从下列来源出口: `vite`: `version`, `rolldownVersion` (`esbuildVersion`/`rollupVersion` 仅用于反比对).

<a id="plugin-compatibility"></a>

## 插件兼容性

大部分Vite插件工作不变——滚动支持Rollup的插件 API。滚动按顺序运行所有平行的滚动钩。如果插件只在构建期间有效:

```ts
{
  ...rollupPlugin(),
  enforce: 'post',
  apply: 'build',
}
```

<a id="new-capabilities"></a>

## 新能力

- 完整捆绑模式(实验性, `vite --experimentalBundle`)
- Chunk 导入地图优化( E)`build.chunkImportMap`)
- 更灵活的块分割/模块联合会支持

<a id="gradual-migration"></a>

## 逐渐迁移

`rolldown-vite` Vite 7 运行在滚落 * 没有 * 其他 Vite 8 更改—— 中间步骤 :

```bash
# Step 1: swap vite for rolldown-vite on Vite 7 (npm alias in package.json)
#   "vite": "npm:rolldown-vite@^7"
# Step 2: undo the alias and upgrade to Vite 8
pnpm add -D vite@8
```

如果移民从 `rolldown-vite`,只有 "NRV"-badged 适用官方移徙指南的各节。

<a id="overriding-vite-in-frameworks"></a>

## 覆盖框架中的维特

当一个框架依赖于旧 Vite 时:

```json
{
  "pnpm": {
    "overrides": {
      "vite": "8.0.0"
    }
  }
}
```

<!--
来源参考：
- https://vite.dev/guide/migration
- https://vite.dev/blog/announcing-vite8
- https://vite.dev/config/shared-options#oxc
-->
