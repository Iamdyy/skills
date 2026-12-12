---
name: pnpm
description: 具有严格依赖解析机制的 Node.js 包管理器。执行 pnpm 命令、通过 pnpm-workspace.yaml 配置工作区，或使用 catalogs、补丁、覆盖配置、配置依赖和全局虚拟存储管理依赖时使用。
metadata:
  author: Anthony Fu
  maintainer: DYY
  version: "2026.11.5"
  source: 生成自 https://github.com/pnpm/pnpm，原始生成脚本见 https://github.com/antfu/skills，当前维护仓库为 https://github.com/Iamdyy/skills
---

pnpm 是快速且节省磁盘空间的包管理器。它使用内容寻址存储在同一机器上的多个项目之间去重，并默认执行严格依赖解析，避免幽灵依赖。

**pnpm v12 使用 Rust 重写了 v11**，已稳定，并保留 v11 的命令、标志、配置及锁文件格式，因此大多数指导同时适用。少量行为有所差异（Git 依赖通过 HTTPS 解析、全局可执行文件感知项目、其他包管理器支持、Linux 上 `packageImportMethod: auto` 优先硬链接），参见 [最佳做法 -- -- 移徙](references/best-practices-migration.md)。

**配置模型（重要）：** pnpm 配置位于 `pnpm-workspace.yaml`（以及全局 `config.yaml`），使用 **camelCase** 键名。`.npmrc` 仅用于认证和 registry 凭据，`package.json` 中的 `pnpm` 字段不再读取。处理项目时应检查 `pnpm-workspace.yaml` 中的配置及工作区结构，`.npmrc` 仅用于认证。CI 始终使用 `--frozen-lockfile`（或 `pnpm ci`）。

> 本技能基于 pnpm 12.18，生成于 2026-11-05。涵盖当前文档描述的 v11/v12 行为（配置拆分、配置包含、隔离的全局包、`allowBuilds`、`pmOnFail`、全局虚拟存储、原生发布管理、工作区任务编排及实验性的 Python/Cargo 支持）。

## 核心

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| CLI 命令 | install/add/remove/update、run、dlx/pnx、工作区、运行时、发布（version、view、sbom、stage） | [核心- cli 键](references/core-cli.md) |
| 配置 | pnpm-workspace.yaml（camelCase）、全局 config.yaml、配置包含、packageConfigs、认证（.npmrc、auth.ini） | [核心配置](references/core-config.md) |
| 工作区 | Monorepo 支持：过滤、工作区协议、共享锁文件、packageConfigs | [核心工作空间](references/core-workspaces.md) |
| 存储 | 内容寻址存储、虚拟存储、node linker 模式（含 loaded/store loader）、冻结或只读存储 | [核心存储](references/core-store.md) |

## 功能

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| Catalogs | 集中管理依赖版本；catalogMode、overrides 中的 catalog: | [特性目录](references/features-catalogs.md) |
| 覆盖 | 强制指定版本（含传递及 peer 依赖）、packageExtensions | [特性覆盖](references/features-overrides.md) |
| 补丁 | 修改第三方包；pnpm-workspace.yaml 中的 patchedDependencies | [特性标记( P)](references/features-patches.md) |
| 别名 | 使用自定义名称（npm:）安装及 registry 别名（namedRegistries） | [特征 - 化名](references/features-aliases.md) |
| 钩子 | .pnpmfile.mjs 钩子（readPackage、updateConfig、beforePacking）、查找器、解析器及获取器 | [特性标记](references/features-hooks.md) |
| Peer 依赖 | 自动安装、严格模式、规则、dedupePeers、peers check | [特性 - 等速程序](references/features-peer-deps.md) |
| 配置依赖 | 通过 configDependencies 跨仓库共享钩子、配置、catalogs 和补丁 | [特性 - 配置 - 依赖性](references/features-config-dependencies.md) |
| 全局虚拟存储及垫片 | 共享 node_modules、Git worktree 多智能体设置、隔离全局包、项目感知的可执行文件、其他包管理器 | [特性- 全球虚拟商店](references/features-global-virtual-store.md) |
| 供应链安全 | 构建审批（allowBuilds）、权限与智能体技能、minimumReleaseAge、trustPolicy、锁文件完整性 | [特性-供应-链-安全](references/features-supply-chain-security.md) |
| 任务编排 | 跨项目任务图（tasks/dependsOn）、并发组、优先级、pnpm pipeline | [特性任务操作](references/features-task-orchestration.md) |
| 发布管理 | 原生版本管理：pnpm change/version -r/lane、lanes、epics、固定组 | [特性转换](references/features-versioning.md) |
| 多生态系统 | 与 npm 一起管理 Python（pypi:）及 Cargo（crate:）依赖（实验性） | [特性- 多生态系统](references/features-multi-ecosystem.md) |

## 最佳实践

| 主题 | 说明 | 参考 |
|-------|-------------|-----------|
| CI/CD 配置 | GitHub Actions、GitLab、Docker、pnpm ci、存储缓存、冻结锁文件 | [最佳做法](references/best-practices-ci.md) |
| 迁移 | npm/Yarn → pnpm、幽灵依赖、pnpm v10 → v11 → v12 升级说明 | [最佳做法 -- -- 移徙](references/best-practices-migration.md) |
| 性能 | 安装优化、allowBuilds、全局虚拟存储、工作区并行化 | [最佳做法 -- -- 业绩](references/best-practices-performance.md) |
