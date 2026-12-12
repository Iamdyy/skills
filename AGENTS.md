# DYY Skills 仓库

从项目文档生成 [Agent Skills](https://agentskills.io/home)。

## 中文化规范

- 新建或更新的 `SKILL.md`、`references/*.md`、`instructions/*.md` 和说明文档均使用简体中文。
- `description` 用中文，保留必要的英文技术术语和触发关键词。
- 保留英文 `name`、目录名、文件名、YAML 字段、API、命令、代码示例及来源链接。
- 翻译标题后检查 Markdown 内部锚点，确保引用有效。
- 同步上游文档时继续使用中文，不用英文覆盖已有译文。
- 保留原始作者、许可证及生成来源，不因翻译修改功能行为。

遵循 [Agent Skills 最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)：聚焦智能体能直接使用的做法，省略读者导览、入门安装和模型已掌握的常识；保持内容精简，不滥拆参考页。

## 技能来源

- **从文档生成：** 对没有自带技能的开源项目，按 `meta.ts` 的 `sources` 把源码克隆到 `sources/{project}/`。这是 Git 忽略的目录，不是子模块。主要读取其 `docs/`，生成到同名的 `skills/{project}/`。
- **手工维护：** DYY 的个人工作流技能使用 `dyy-*`。改编自上游时保留原作者和来源，通过 `metadata.maintainer` 标注维护者。既有项目规则优先于通用偏好。用户没有要求时，不改这类技能。

## 仓库结构

- `meta.ts`：项目来源与技能登记。
- `instructions/{project}.md`：特定项目的生成约定。
- `sources/{project}/docs/`：上游文档。
- `skills/{project}/SKILL.md`：技能入口和参考索引。
- `skills/{project}/GENERATION.md`：生成元数据。
- `skills/{project}/references/`：按主题拆分的参考页。

## 生成与更新

1. 新项目在 `meta.ts` 的 `sources` 登记仓库地址，再通过下列命令初始化。

   ```bash
   nr start init -y
   ```

   用 `nr start sync` 拉取最新文档，用 `nr start check` 查看落后的来源。
2. 阅读上游文档和（若存在）`instructions/{project}.md`，先理解再写。参考文件按 `core`、`features`、`best-practices`、`advanced` 等分类命名；有必要时再新增分类。
3. 新建时同步写参考页、`SKILL.md` 索引及记录来源提交的 `GENERATION.md`。更新时先按旧 SHA 检查文档差异：

   ```bash
   cd sources/{project}
   git diff {old-sha}..HEAD -- docs/
   ```

   更新受影响的参考页、入口里的版本和索引，以及 `GENERATION.md` 中的来源 SHA。

## 文件约定

- **`SKILL.md`**：`name` 用短横线分隔的小写英文；`description` 简要说明用途和触发场景；`metadata` 记录作者、维护者、来源及最近同步日期。正文写明生成时所依据的工具版本，并提供简短参考索引。
- **`GENERATION.md`**：记录本地来源路径、Git SHA 和生成日期。
- **`references/*.md`**：每页一个概念，用 `name` 和 `description` 描述范围；正文给出用法、实际示例和要点，并在末尾保留源文档链接。

## 写作要点

不要逐字复制上游文档。写给智能体看的内容应该简明、可操作，有经过验证的示例。不只说明怎么做，也说明什么时候做、为什么做。
