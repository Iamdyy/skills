---
name: pr-body
description: "每项决定指南和模板 PR 报告摘要和核查始终存在;其他各节只有在使审查更快或更准确时才予以增加。"
---

<a id="pr-body-template"></a>

# PR 车体模板

选择审查者需要的章节, 而不是模板提供的内容。 请不要创建内容来填充标题 。 本地小的更改是 `Summary` 联合国 `- close #N` line), a `User prompts` 块,和 a `Verification` block.

<a id="summary"></a>

## 摘要

主导问题或能力,然后是结果和为什么采取这一办法。

```markdown
## Summary

Uploads over ~10MB failed silently because the client dropped the response body on a 413.
This surfaces the error to the caller and retries once with chunked transfer.

- close #482
```

结束语:将每个问题作为清单项目逐一列出, `- close #123`,所以 GitHub 把它们当作漂亮的发行卡。使用 `- refs #123` 问题专家会议 PR 不应该关闭。

为了一个更大的 PR中,在摘要结尾处以简单语言 `In short:` 模块外的读取器可使用两到三句的行。它可以双倍表示检查:如果它没有意义,变化可能也不会。

对于堆叠的 PR 添加一行,例如: `Stacked on #480; only the last two commits belong to this PR.`

<a id="user-prompts"></a>

## 用户提示

总结用户在会话中说的话, 这样审查者就可以看到修改背后的意图。 只包含用户所陈述的事实: 请求、 要求、 约束、 偏好以及更正 。 不要添加代理解释、 猜测或推理 。 简略地说, 要保持顺序, 并省略寒暄及敏感信息 。

```markdown
## User prompts

- Model: `claude-sonnet-5-5`, harness: `Claude Code`
- Asked to retry uploads that fail with 413.
- Said the retry must happen at most once.
- Corrected: surface the error in the CLI instead of logging it.
```

如会话本身(系统即时或环境)所报告,以一条线命名模型并控制代理运行。不要猜测;写 `unknown` 如果没有说明的话。

如果用户只给出一个请求,一个子弹就足够了.

<a id="evidence-by-change-type"></a>

## 按变化类型分列的证据

描述可以传达信念,而不是证明。显示有效的变化,而不是说它有效。将匹配的证明放进去 `Verification` (或专款) `## Evidence` 用于较大PRs的章节).

| Change | Evidence |
| --- | --- |
| Visible UI | 前后同一页,大小和收缩相同;如果移动,则短视频。见 [视觉证据](visual-evidence.md) |
| 错误修复 | 双方输入相同, 每次都输出 |
| 更快或便宜一点 | 双方的工作量相同,不止一次 |
| 命令或构建输出 | 前后实际抓取的输出, 从未重打过 |
| New API | 密码会有人用它写 |

- "之前"是活的(基地分支,生产,最后部署),绝不是假的回归.
- 检查每个抓获,特工可以有把握地截取或测量错误的东西.
- 只使用演示或消毒数据 。
- 例如,说明哪些没有运行 `Not checked in a browser yet.`
- 安全修复是例外:缩短描述,将开发细节延后到释放.

<a id="change-map"></a>

## 更改地图

当 diff 触及多个模块或移动它们之间的责任时使用。行是模块或边界,而不是文件 。

```markdown
## Change map

| Module | Before | After | Description |
| --- | --- | --- | --- |
| `upload/client` | Swallowed non-2xx responses | Maps 413 to `PayloadTooLarge`, retries once chunked | Callers can distinguish size errors from network errors |
| `cli/upload` | Printed generic "failed" | Prints the mapped error and hint | Actionable output for users |
```

当布局本身是变化时,一个简短的责任树会有所帮助:

```text
server/
├── routes/      # accept and validate input
├── domain/      # own the invariants
└── adapters/    # talk to external systems
```

<a id="architecture-and-behavior"></a>

## 结构和行为

使用一个图表来解释变化速度快于表达。 保持节点名称与真实模块或符号绑定, 并用调用、 事件或数据标记箭头 。

- 模块流量( E)`flowchart LR`用于跨模块特征或边界移动。
- 更改顺序、 同步工作、 重试、 取消、 或清理的序列图 。 `alt` 分支到代码分支。
- 更改的过渡状态或终端状态的状态图。

对于改变流或状态的固定,请显示 `Before` and `After` 在同一抽象级的对齐中,然后指定变化的确切边缘或步骤,这样阅读器就不必对图表进行调试。

```mermaid
sequenceDiagram
  participant C as CLI
  participant U as UploadClient
  participant S as Server
  C->>U: upload(file)
  U->>S: PUT /assets
  alt 413 Payload Too Large
    S-->>U: 413
    U->>S: PUT /assets (chunked)
    S-->>U: 201
  else success
    S-->>U: 201
  end
  U-->>C: AssetUrl
```

当图预期但不适用时,请说明: `Not applicable: only renames a constant, no runtime flow changes.`

<a id="boundaries-and-risks"></a>

## 边界和风险

当变化有真实的失败模式、变化、迁移或外部影响时使用。只包含重要的行。

```markdown
## Boundaries and risks

| Invariant or boundary | Failure mode | Protection | Evidence or gap |
| --- | --- | --- | --- |
| Retry happens at most once | Infinite loop on persistent 413 | `attempt` counter, hard cap of 1 | `upload.test.ts` "does not retry twice" |
| Chunked upload is idempotent | Duplicate asset on retry | Server dedupes by content hash | Not verified in this PR |
```

要扫描的风险组:输入验证和认证;故障映射、重试、重复、货币、订购、清理;计划改变、回填、回滚;日志或错误有效载荷中的秘密; UI 装入,错误,空, Stale, 和重复动作状态 。

Write `Not verified` 而不是将风险问题变成索赔。

<a id="visual-changes"></a>

## 视觉变化

仅用于用户可见 UI 更改。图像行第一,标签行第二。见 [视觉证据](visual-evidence.md) 捕捉和附着。

```markdown
## Visual changes

| Before | After |
| --- | --- |
| ![](./shots/base/settings-connection.png) | ![](./shots/head/settings-connection.png) |
| Settings / Connection, 1440x900, dark | Settings / Connection, 1440x900, dark |
```

Use `Absent` 为新状态和 `Removed` 对于一个删除的。

<a id="rollout-and-follow-up"></a>

## 推出和后续

可选性 迁移 特征旗帜 分阶段推出 监测 已知差距 需要后续公关 说明每个差距块是否合并.

<!--
来源参考：
- https://github.com/moeru-ai/airi/blob/main/.agents/skills/create-pr/references/pr-body.md
- https://hugorcd.com/writing/what-my-pull-requests-look-like-now（Hugo Richard：按变更类型提供证据、如实说明，并用通俗语言收尾）
-->
