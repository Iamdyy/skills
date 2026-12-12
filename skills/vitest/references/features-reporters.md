---
name: reporters
description: "内置的记者,默认选择,以及 CI/output 配置"
---

<a id="reporters"></a>

# 报告器

选择通过 `--reporter` or `reporters` 配置。 配置 `reporters` **replaces** 默认列表 - 扩展 `configDefaults.reporters` 留着他们。

```ts
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    reporters: ['verbose', ['junit', { suiteName: 'UI tests' }]],
    // keep defaults and add one:
    // reporters: ['json', ...configDefaults.reporters],
  },
})
```

<a id="default-selection"></a>

## 默认选择

When `reporters` 未设定, Vitest 自动选择 :

- `default` 用于正常终端运行
- **`minimal` (alias `agent`)** 当它探测到一个 **AI 编码代理** – 只有测试失败 + 错误, 没有摘要或传递日志, 优化为剪切符号使用 。
- `github-actions` 添加时 `process.env.GITHUB_ACTIONS === 'true'`

<a id="built-in-reporters"></a>

## 内设记者

| Reporter | Use |
|----------|-----|
| `default` | 摘要 + 崩溃通过文件; 打印完整树 single/failing  文件 |
| `verbose` | 每完成测试一行( v4 中的平面列表); 只有记者在通过时显示说明 |
| `tree` | Like `default` 但总是显示每个测试( 旧的 v3 动词) |
| `dot` | 每个测试一个点; 仅针对失败的细节 |
| `minimal` / `agent` | 仅失败;最好 AI/LLM 工作流程 |
| `junit` | JUnit XML (暂定,见下文) |
| `json` | 相容的游戏 JSON; 包含 `coverageMap` 当覆盖启用时 |
| `tap` / `tap-flat` | TAP (已注销/平) |
| `html` | Interactive UI 报告(需求) `@vitest/ui`) |
| `blob` | 序列化结果 `--merge-reports` |
| `github-actions` | 工作流程说明+工作摘要 |
| `hanging-process` | 列出防止退出的程序( 调试) |

> v4 已删除 `basic` 记者(相当于 `['default', { summary: false }]`旧的 `verbose` 平面行为移到这里; 使用 `tree` 为巢景.

<a id="output-files"></a>

## 输出文件

> **v5:** the `json` and `junit` 记者们,现在 **默认写入文件** (`.vitest/json/output.json`, `.vitest/junit/output.xml`)而不是 stdout。如果您将输出管道化(`vitest --reporter=json | jq`中,读取该文物,或选择与 `reporters: [['json', { stdout: true }]]`明确 `outputFile` 仍然受到尊重。

```bash
vitest --reporter=json --outputFile=./test-output.json
```

```ts
defineConfig({
  test: {
    reporters: ['junit', 'json'],
    outputFile: { junit: './junit.xml', json: './report.json' },
  },
})
```

<a id="junit-templating"></a>

## JUU 调制

```ts
reporters: [['junit', {
  suiteNameTemplate: '{title}',     // {title} {filename} {basename} {displayName}
  classnameTemplate: '{classname}', // {classname} {title} {suitename} {filename} ...
  titleTemplate: '{title}',
  ancestorSeparator: ' > ',
  addFileAttribute: true,
}]]
```

`{filename}` 是那个 **relative** 路径( 使用 `{basename}` 。模板也可以是接收所有变量的函数。

<a id="html-report-v5-paths"></a>

## HTML 报告(v5路径)

The HTML 记者通过 `outputDir` (default `.vitest`);条目是 `<outputDir>/index.html`. Use `singleFile: true` 用于自成一体的可共享文件(大;覆盖不内含)。

```ts
reporters: [['html', { singleFile: true }]]
```

<a id="blob--merge-cisharding"></a>

## 组合和合并( B)CI/sharding)

Blobs 默认为 `.vitest/blob/`标记环境 `VITEST_BLOB_LABEL` 或记者 `label` option:

```bash
vitest run --reporter=blob --outputFile=reports/blob-1.json
vitest --merge-reports=reports --reporter=junit --reporter=default
```

Blob 报告不包括文件附件 – 合并 `attachmentsDir` (`.vitest/attachments/`) separately. `--reporter=blob`/`--merge-reports` 不要在监视模式下工作。

<a id="key-points"></a>

## 要点

- Configuring `reporters` 替换默认值 - 分布 `configDefaults.reporters` 留着它们
- The `minimal`/`agent` 自动选择记者 AI 代理和最小化符号使用
- Use `tree` 用于每次测试的嵌入式视图(旧 v3) `verbose`)
- v5 文物(blob、附件、 HTML(活在水下) `.vitest/`

<!--
来源参考：
- https://vitest.dev/guide/reporters
- https://vitest.dev/config/reporters
-->
