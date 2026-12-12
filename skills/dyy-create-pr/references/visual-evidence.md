---
name: visual-evidence
description: "Capture before/after 用户可见的截图 UI  从合并基数和 PR 头部,然后把它们附在 PR 带gh --attach 而不将图像输入回转。"
---

<a id="visual-evidence"></a>

# 视觉证据

Every PR 改变一个用户对船只的看法 before/after  每个受影响的状态为对。屏幕截图生活在 GitHub 的用户附着存储器中,从未在寄存器中 。

<a id="capture"></a>

## 采集证据

1. 列出每个受影响的表面: 页面, 路由, 对话框, 组件, 响应断点, 主题, 地方 。 共享原始或全球风格的改变需要多个消费者, 而不是一个代表性的页面 。
2. 给每个状态一个稳定的标识和可读标题, 例如 `settings-connection` / `Settings / Connection`.
3. 请检查date=中的日期值 (帮助) 离散的临时工作树上的合并基础,所以工作分支不受影响:

   ```bash
   base=$(git merge-base origin/main HEAD)
   git worktree add --detach /tmp/pr-base "$base"
   ```

4. 从两部修订版中捕捉到相同的状态 不论收录的内容是什么 Playwright 故事本 / Histoire stories, Vishot, `agent-browser screenshot`,或者应用程序自己的dev服务器加上浏览器。在临时路径上优先选择已有故事或e2e情景。
5. 使用相同的视图、 主题、 地方、 固定数据以及两个修改的准备条件。 只使用演示或消毒数据, 绝不是真实的用户内容 。 将输出写入被忽略的目录, 如 `.pr-shots/base/<id>.png` and `.pr-shots/head/<id>.png`.
6. 查看每个图像。 代理可以自信地抓错页面 。 拒绝空白、 装入、 错误或不稳定的抓取, 除非该状态是更改的主题 。 PR;记录原因而不是放弃状态.
7. Record `before: absent` 新添加的状态 `after: removed` 对于一个删除的。
8. 运行两个修订版的完全相同的抓取命令。 当设置从图像中不明显时, 添加命令和一个简短的列表( Q) 。`id`, `title`, `viewport`, `before` / `after` 订正案) `## Visual changes` 这样评论员就可以复制它。

移除之后的临时工作树 PR 创建时间 : `git worktree remove /tmp/pr-base`.

<a id="attach"></a>

## 附上证据

更新的 GitHub CLI (2.99+)可以直接从命令行中附加文件:它将本地图像和视频上传到 `--attach` ([文档](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli)) 并重写将正文中的本地路径与上传路径匹配 URL。用普通本地路径写正文,然后通过每个文件:

```markdown
## Visual changes

| Before | After |
| --- | --- |
| ![Settings / Connection before](.pr-shots/base/settings-connection.png) | ![Settings / Connection after](.pr-shots/head/settings-connection.png) |
| Settings / Connection, 1440x900, dark | Settings / Connection, 1440x900, dark |
```

```bash
gh pr create \
  --title "fix(settings): keep connection form visible on narrow widths" \
  --body-file /tmp/pr-body.md \
  --attach .pr-shots/base/settings-connection.png \
  --attach .pr-shots/head/settings-connection.png
```

- 路径在 `--attach` 必须准确匹配体内的路径;未匹配的文件附在体内的末尾。
- `gh pr edit --attach` and `gh pr comment --attach` 工作方式与后续行动相同。
- 视频参考( A)`![](path.mp4)`)作为玩家在其段落中单独提出。
- 附加需要按下访问 repo 。 只有图像和媒体类型被接受 。

创建 PR 后打开检查，确认每张图片都能显示且与标签对应。不要用 GET/HEAD 探测附件 URL：匿名访问可能返回 404，但图片仍能在 GitHub 内正常显示。

<a id="fallback"></a>

## 回退方案

On a `gh` without `--attach`,将每个文件上传到捆绑的脚本上,粘贴返回的脚本 URL 进入体内:

```bash
url=$(scripts/upload-github-attachment.sh .pr-shots/head/settings-connection.png)
# -> https://github.com/user-attachments/assets/...
```

- Pass `--repo OWNER/REPO` 当当前目录不解决目标寄存器时。
- 奥特来自 `gh auth token`, or `GH_TOKEN` / `GITHUB_TOKEN` 当不存在交互式会话时。脚本从不打印符号。
- 上传端点是没有记录的。 将被拒绝的上传视为屏蔽: 停止并报告本地路径, 而不是提交图像 。

<!--
来源参考：
- https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli
- https://github.com/moeru-ai/airi/blob/main/.agents/skills/create-pr/SKILL.md
- https://github.com/moeru-ai/airi/blob/main/.agents/skills/upload-github-attachment/SKILL.md
- https://github.com/antfu/pulls.review/pull/76
- https://island94.org/2026/08/programmatically-upload-attachments-to-github-issues-pull-requests-comments
- https://hugorcd.com/writing/what-my-pull-requests-look-like-now (Hugo Richard)
-->
