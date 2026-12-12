---
name: vite
description: Vite 构建工具配置、插件 API、SSR 以及 Vite 8 Rolldown 迁移。处理 Vite 项目、vite.config.ts、Vite 插件、构建库或 SSR 应用时使用。
metadata:
  author: Anthony Fu
  maintainer: DYY
  version: "2026.11.5"
  source: 生成自 https://github.com/vitejs/vite，原始生成脚本见 https://github.com/antfu/skills，当前维护仓库为 https://github.com/Iamdyy/skills
---

# Vite

> 基于 Vite v8.3.5（由 Rolldown 驱动），生成于 2026-11-05。Vite 8 使用 Rolldown 打包器与 Oxc 转换器替代 esbuild + Rollup。

Vite 是新一代前端构建工具，提供快速开发服务器（原生 ESM + HMR）及优化的生产构建。

## 偏好

- 使用 TypeScript，优先采用 `vite.config.ts`
- 始终使用 ESM，避免 CommonJS

## 核心

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 配置 | `vite.config.ts`, `defineConfig`, 条件配置, `loadEnv` | [核心配置](references/core-config.md) |
| 功能 | `import.meta.glob`, 资源查询参数 (`?raw`, `?url`), `import.meta.env`, HMR API | [核心特征](references/core-features.md) |
| 插件 API | Vite 专用钩子、虚拟模块、插件顺序 | [核心插件- api](references/core-plugin-api.md) |

## 构建与 SSR

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 构建与 SSR | 库模式、SSR 中间件模式, `ssrLoadModule`, JavaScript API | [建设与sr](references/build-and-ssr.md) |

## 进阶

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 环境 API | Vite 6+ 多环境支持、自定义运行时 | [环境- api](references/environment-api.md) |
| Rolldown 迁移 | Vite 8 变更：Rolldown 打包器、Oxc 转换器、配置迁移 | [向下流动](references/rolldown-migration.md) |

## 快速参考

### CLI 命令

```bash
vite              # 启动开发服务器
vite build        # 生产构建
vite preview      # 预览生产构建
vite build --ssr  # SSR 构建
```

### 常用配置

```ts
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [],
  resolve: { alias: { '@': '/src' } },
  server: { port: 3000, proxy: { '/api': 'http://localhost:8080' } },
  build: { target: 'esnext', outDir: 'dist' },
})
```

### 官方插件

- `@vitejs/plugin-vue` - Vue 3 SFC 支持
- `@vitejs/plugin-vue-jsx` - Vue 3 JSX
- `@vitejs/plugin-react` - 使用 Oxc/Babel 的 React
- `@vitejs/plugin-react-swc` - 使用 SWC 的 React
- `@vitejs/plugin-legacy` - 旧版浏览器支持
