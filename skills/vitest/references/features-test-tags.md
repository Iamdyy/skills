---
name: test-tags
description: "用标签进行标签测试以过滤运行和应用共享的运行选项"
---

<a id="test-tags-41"></a>

# 测试标记( 4. 1+)

标记标签测试, 这样您可以过滤运行什么并应用共享选项( 超时、 重试) 到一个覆盖许多文件的测试 * 类别。 当类别需要不同时, 访问对项目的标记 timeouts/retries (无异) pools/environments).

<a id="defining-tags"></a>

## 定义标记

Tags **必须在配置中声明** - 使用未定义的标签投掷,除非 `strictTags: false`。每个标签可以携带适用于每个标有标签的测试的选项:

```ts
// vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    tags: [
      { name: 'frontend', description: 'Frontend tests.' },
      { name: 'db', description: 'Database queries.', timeout: 60_000 },
      {
        name: 'flaky',
        retry: process.env.CI ? 3 : 0,
        timeout: 30_000,
        priority: 1, // lower priority number wins on conflicts
      },
    ],
    strictTags: true, // default: error on unknown tags
  },
})
```

类型安全标签名称( 工具) `TestTags`,在 tsconfig 中包含此文件 :

```ts
import 'vitest'

declare module 'vitest' {
  interface TestTags {
    tags: 'frontend' | 'backend' | 'db' | 'flaky'
  }
}
```

<a id="applying-tags"></a>

## 正在应用标记

```ts
import { describe, test } from 'vitest'

test('renders homepage', { tags: ['frontend'] }, () => {})

// Tags inherit from the parent suite
describe('API endpoints', { tags: ['backend'] }, () => {
  test('validates input', { tags: ['validation'] }, () => {
    // has both "backend" (inherited) and "validation"
  })
})
```

用 JSDoc 在文件中标记每个测试 `@module-tag` 文件顶端( 适用于 **all** 测试在文件中,而不仅仅是下一个:

```ts
/**
 * @module-tag admin/pages/dashboard
 */
test('dashboard renders', () => {})
```

<a id="option-conflict-resolution"></a>

### 解决冲突的备选办法

当几个标记设置相同的选项在一个测试上, `priority` 先赢( 下数) , 然后是数组顺序。 测试本身的选项总是赢 :

```ts
test('flaky db test', { tags: ['flaky', 'db'] }) // timeout 30_000 (flaky priority 1), retry 3
test('override', { tags: ['flaky', 'db'], timeout: 120_000 }) // timeout 120_000, retry 3
```

<a id="filtering-by-tag"></a>

## 通过标签过滤

Use `--tagsFilter` 带有以下表达式:

```bash
vitest --tagsFilter "frontend"
vitest --tagsFilter "db && !flaky"
vitest --tagsFilter "(unit || e2e) && !slow"
vitest --tagsFilter "api/*"            # wildcard
vitest --list-tags                     # list defined tags (=json for JSON)
```

Operators: `and`/`&&`, `or`/`||`, `not`/`!`, `*` wildcard, `()` 组合。优先发言: `not` > `and` > `or`. Multiple `--tagsFilter` 旗子组合到 AND。标记名称不可能是 `and`/`or`/`not` 或包含特殊 chars/spaces.

程序:通过 `tagsFilter: ['frontend and backend']` to `startVitest`/`createVitest`.

<a id="checking-the-filter-at-runtime"></a>

## 运行时正在检查过滤器

未安排匹配测试时跳过昂贵的设置 :

```ts
import { beforeAll, TestRunner } from 'vitest'

beforeAll(async () => {
  if (TestRunner.matchesTags(['db'])) {
    await seedDatabase()
  }
})
```

Returns `true` 当活动者 `--tagsFilter` 包括用这些标记进行测试(或当没有过滤器时)。

<a id="key-points"></a>

## 要点

- 标记必须在配置中声明; CLI 过滤器是 `--tagsFilter` (not `--tags`)
- 标记继承自父套件和 `@module-tag` JSDoc 评论
- 对共享的交叉类别使用标记 timeout/retry; 使用 [项目](advanced-projects.md) 用于不同 pools/environments
- `TestRunner.matchesTags` 门很贵 `globalSetup`/`beforeAll` work

<!--
来源参考：
- https://vitest.dev/guide/test-tags
- https://vitest.dev/config/tags
-->
