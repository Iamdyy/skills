# DYY Skills

DYY 维护的中文 Agent Skills。这里收录日常开发、代码审查和前端工具的实用工作流，适合按项目选择安装，不必全局装满。

这个仓库改编自 [Anthony Fu 的 Skills](https://github.com/antfu/skills)。原始作者、来源链接及 [MIT 许可证](LICENSE.md) 均保留。这里的安装入口指向 DYY 维护的版本。

## 安装

使用 [skills CLI](https://github.com/vercel-labs/skills)，在目标项目里执行：

```bash
pnpx skills add Iamdyy/skills --skill vue --skill vite --skill vitest
```

如果你想安装全部技能到当前项目：

```bash
pnpx skills add Iamdyy/skills --skill='*'
```

需要跨项目共用时才加 `-g`。修改尚未推送时，可把 `Iamdyy/skills` 换成本地仓库路径，例如 `/path/to/skills`。已安装的 `antfu-*` 不会自动改名；按需安装新的 `dyy-*`，再移除旧副本以避免重复触发。

## 个人工作流

| 技能 | 用途 |
| --- | --- |
| [dyy-workflow](skills/dyy-workflow) | 梳理项目约定、前端工具链和 Monorepo；优先遵循已有项目规范。 |
| [dyy-create-pr](skills/dyy-create-pr) | 准备可审查的 GitHub PR，默认先写标题和正文。 |
| [dyy-dispatcher](skills/dyy-dispatcher) | 用户明确启用时，用 worktree 和看板协调多个任务。 |
| [dyy-query](skills/dyy-query) | 分轮澄清需求和设计决策，不把讨论当成执行授权。 |
| [dyy-review](skills/dyy-review) | 默认只读审查 GitHub PR，报告问题和验证依据。 |
| [dyy-simplify](skills/dyy-simplify) | 精简改动，只保留满足目标且经过验证的代码。 |
| [dyy-upgrade-deps](skills/dyy-upgrade-deps) | 按指定范围评估或升级依赖，核对兼容性和锁文件。 |

## 前端参考

| 技能 | 用途 |
| --- | --- |
| [vue](skills/vue) | Vue 组件、响应式与组合式 API。 |
| [pinia](skills/pinia) | Vue 状态管理。 |
| [vite](skills/vite) | 构建配置、插件和版本迁移。 |
| [vitest](skills/vitest) | 测试编写、模拟与覆盖率。 |
| [unocss](skills/unocss) | 原子化样式、规则和预设。 |
| [pnpm](skills/pnpm) | 工作区、依赖和锁文件管理。 |

## 维护

`meta.ts` 是技能清单。维护者可通过 `pnpm start check` 检查已初始化的上游文档来源，再按 [AGENTS.md](AGENTS.md) 更新中文技能。日常安装和使用技能不需要运行生成命令。

## 许可证

仓库内容及生成脚本遵循 [MIT 许可证](LICENSE.md)。
