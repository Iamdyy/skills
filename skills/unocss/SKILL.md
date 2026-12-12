---
name: unocss
description: UnoCSS 即时原子化 CSS 引擎，是 Tailwind CSS 的超集。配置 UnoCSS、编写工具规则和快捷方式，或使用 Wind、Icons、Attributify 等预设时使用。
metadata:
  author: Anthony Fu
  maintainer: DYY
  version: "2026.9.25"
  source: 生成自 https://github.com/unocss/unocss，原始生成脚本见 https://github.com/antfu/skills，当前维护仓库为 https://github.com/Iamdyy/skills
---

UnoCSS 是灵活且可扩展的即时原子化 CSS 引擎。核心不预设具体风格，所有 CSS 工具类均由预设提供。它是 Tailwind CSS 的超集，基础语法可以复用 Tailwind 知识。

**重要：** 编写 UnoCSS 代码之前，应检查项目根目录中的 `uno.config.*` 或 `unocss.config.*`，了解可用的预设、规则和快捷方式。项目配置不明确时，避免使用 Attributify 模式及其他高级特性，只使用基础 `class`。

> 本技能基于 UnoCSS v66.10.5，生成于 2026-09-25。

## 核心

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 配置 | 配置文件设置及所有配置选项 | [核心配置](references/core-config.md) |
| 规则 | 用于生成 CSS 工具类的静态和动态规则 | [核心规则](references/core-rules.md) |
| 快捷方式 | 将多个规则组合成单个简写 | [核心短数](references/core-shortcuts.md) |
| 主题 | 颜色、断点及设计令牌的主题系统 | [核心主题](references/core-theme.md) |
| 变体 | 为规则应用 hover:、dark:、响应式等变体 | [核心变量](references/core-variants.md) |
| 提取 | UnoCSS 如何从源代码提取工具类 | [核心提取](references/core-extracting.md) |
| 允许列表与阻止列表 | 强制包含或排除特定工具类 | [核心安全列表](references/core-safelist.md) |
| 层与预置样式 | CSS 层排序及原始 CSS 注入 | [核心层](references/core-layers.md) |
| 处理器 | 转换生成的 CSS 层（包括 Lightning CSS） | [核心处理器](references/core-processors.md) |

## 预设

### 主要预设

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| Wind3 预设 | 兼容 Tailwind CSS v3 / Windi CSS 的预设（最常用） | [预设风向3](references/preset-wind3.md) |
| Wind4 预设 | 兼容 Tailwind CSS v4，支持现代 CSS 特性 | [预设风向4](references/preset-wind4.md) |
| Mini 预设 | 用于自定义构建的最小必要工具类预设 | [预设最小值](references/preset-mini.md) |

### 功能预设

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| Icons 预设 | 使用 Iconify 任意图标集的纯 CSS 图标 | [预设逗号](references/preset-icons.md) |
| Attributify 预设 | 在 HTML 属性而非 class 中组织工具类 | [预设分配](references/preset-attributify.md) |
| Typography 预设 | 提供排版默认样式的 prose 类 | [预设打字法](references/preset-typography.md) |
| Web Fonts 预设 | 便捷集成 Google Fonts 及其他 Web 字体 | [预设网络信息](references/preset-web-fonts.md) |
| Tagify 预设 | 将工具类用作 HTML 标签名 | [预设标签](references/preset-tagify.md) |
| Rem to Px 预设 | 将工具类的 rem 单位转换为 px | [预设重排至px](references/preset-rem-to-px.md) |

## 转换器

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 变体分组 | 为具有相同前缀的工具类提供分组简写 | [变压器变异组](references/transformer-variant-group.md) |
| 指令 | CSS 指令：@apply、@screen、theme()、icon() | [变压器方向](references/transformer-directives.md) |
| 编译类名 | 将多个类编译为单个哈希类名 | [变压器编组类](references/transformer-compile-class.md) |
| Attributify JSX | 支持 JSX/TSX 中无值属性模式 | [变压器-调试器-jsx](references/transformer-attributify-jsx.md) |

## 集成

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| Vite 集成 | 使用 Vite 配置 UnoCSS 及框架相关建议 | [集成 - 视频](references/integrations-vite.md) |
| Nuxt 集成 | Nuxt 应用的 UnoCSS 模块 | [集成- nuxt( 集成- nuxt)](references/integrations-nuxt.md) |
