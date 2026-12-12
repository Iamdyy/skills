---
name: pinia
description: Pinia 是 Vue 官方的类型安全、可扩展状态管理库。定义 store、处理 state/getters/actions 或实现 Vue 应用的状态管理模式时使用。
metadata:
  author: Anthony Fu
  maintainer: DYY
  version: "2026.9.25"
  source: 生成自 https://github.com/vuejs/pinia，原始生成脚本见 https://github.com/antfu/skills，当前维护仓库为 https://github.com/Iamdyy/skills
---

# Pinia

Pinia 是 Vue 官方状态管理库，设计直观且类型安全，支持 Options API 和 Composition API，并提供一流的 TypeScript 支持及开发工具集成。

> 本技能基于 Pinia v4.0.3，生成于 2026-09-25。

## 核心参考

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| Store | 定义 store、state、getters、actions、storeToRefs 及订阅 | [核心存储器](references/core-stores.md) |

## 功能

### 扩展性

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 插件 | 使用自定义属性、状态及行为扩展 store | [特性插件](references/features-plugins.md) |

### 可组合性

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 组合式函数 | 在 store 中使用 Vue 组合式函数（VueUse 等） | [特性组合器](references/features-composables.md) |
| 组合 Store | store 之间的通信，避免循环依赖 | [特性编译库](references/features-composing-stores.md) |

## 最佳实践

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 测试 | 使用 @pinia/testing 进行单元测试、模拟与存根 | [最佳做法测试](references/best-practices-testing.md) |
| 组件外使用 | 在导航守卫、插件、中间件中使用 store | [最佳做法 -- -- 外部组成部分](references/best-practices-outside-component.md) |

## 进阶

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| SSR | 服务端渲染、状态激活 | [高级老师](references/advanced-ssr.md) |
| Nuxt | Nuxt 集成、自动导入、SSR 最佳实践 | [高级nuxt](references/advanced-nuxt.md) |
| HMR | 开发时的热模块替换 | [高级汉字](references/advanced-hmr.md) |

## 关键建议

- 复杂逻辑、组合式函数和侦听器优先采用 **设置存储**
- 解构 state/getters 时**使用 `storeToRefs()`** 保留响应式
- **Actions 可直接解构**，因为它们已绑定到 store
- **在函数内部调用 store**，而非模块作用域，尤其是 SSR
- 为每个 store **添加 HMR 支持**，改善开发体验
- 组件测试中**使用 `@pinia/testing`** 模拟 store
