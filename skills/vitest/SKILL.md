---
name: vitest
description: Vitest 是基于 Vite 且兼容 Jest API 的快速单元测试框架。编写测试、模拟对象、配置覆盖率或处理测试过滤与 fixtures 时使用。
metadata:
  author: Anthony Fu
  maintainer: DYY
  version: "2026.10.23"
  source: 生成自 https://github.com/vitest-dev/vitest，原始生成脚本见 https://github.com/antfu/skills，当前维护仓库为 https://github.com/Iamdyy/skills
---

Vitest 是基于 Vite 的新一代测试框架，提供与 Jest 兼容的 API，开箱即用地支持原生 ESM、TypeScript 和 JSX。它与 Vite 应用共享配置、转换器、解析器及插件。

**主要特性：**
- Vite 原生支持：使用 Vite 转换流程，实现类似 HMR 的快速测试更新
- 兼容 Jest：可直接替换大多数 Jest 测试套件
- 智能监听模式：根据模块依赖图仅重新运行受影响的测试
- 无需配置即可支持原生 ESM、TypeScript、JSX
- 多线程 worker 并行执行测试
- 基于 V8 或 Istanbul 的内置覆盖率
- 快照测试、模拟及 spy 工具

> 本技能基于 Vitest 5.1.0-beta.1，生成于 2026-10-23。

## 核心

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 配置 | Vitest 与 Vite 的配置集成、defineConfig 用法 | [核心配置](references/core-config.md) |
| CLI | 命令行接口、命令及选项 | [核心- cli 键](references/core-cli.md) |
| 测试 API | test/it 函数及 skip、only、concurrent 等修饰符 | [核心测试- api](references/core-test-api.md) |
| Describe API | 通过 describe/suite 组织测试及嵌套套件 | [核心描述](references/core-describe.md) |
| Expect API | toBe、toEqual 断言、匹配器及非对称匹配器 | [核心预期](references/core-expect.md) |
| 钩子 | beforeEach、afterEach、beforeAll、afterAll、aroundEach | [核心键](references/core-hooks.md) |

## 功能

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| 模拟 | 使用 vi 工具模拟函数、模块、定时器及日期 | [特性模拟](references/features-mocking.md) |
| 快照 | 通过 toMatchSnapshot 和内联快照进行快照测试 | [特性图](references/features-snapshots.md) |
| 覆盖率 | 使用 V8 或 Istanbul 提供代码覆盖率 | [特性覆盖](references/features-coverage.md) |
| 测试上下文 | 测试 fixtures、context.expect、test.extend 自定义 fixtures | [特性文字](references/features-context.md) |
| 并发 | 并发测试、并行执行及分片 | [特征货币](references/features-concurrency.md) |
| 过滤 | 按名称、文件模式和标签过滤测试 | [特性过滤](references/features-filtering.md) |
| 测试标签 | 使用标签筛选测试并应用共享选项 | [特性测试标签( T)](references/features-test-tags.md) |
| 报告器 | 内置报告器、默认选择及 CI/输出配置 | [特性报告员](references/features-reporters.md) |
| 基准测试 | 使用 bench fixture（Tinybench）编写基准测试 | [特性基准标记](references/features-benchmarking.md) |

## 进阶

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| Vi 工具 | vi 辅助工具：mock、spyOn、虚拟定时器、hoisted、waitFor | [高级六级](references/advanced-vi.md) |
| 环境 | 测试环境：node、jsdom、happy-dom、自定义环境 | [先进环境](references/advanced-environments.md) |
| 类型测试 | 使用 expectTypeOf 和 assertType 进行类型级测试 | [高级类型测试](references/advanced-type-testing.md) |
| 项目 | 多项目工作区及各项目独立配置 | [高级项目](references/advanced-projects.md) |
