---
name: snapshot-testing
description: "带有文件、 内含、 文件快照的快照测试"
---

<a id="snapshot-testing"></a>

# 快照测试

快照测试捕获输出,并与存储的引用进行比较.

<a id="basic-snapshot"></a>

## 基本快照

```ts
import { expect, test } from 'vitest'

test('snapshot', () => {
  const result = generateOutput()
  expect(result).toMatchSnapshot()
})
```

创建首个运行 `.snap` file:

```js
// __snapshots__/test.spec.ts.snap
exports['snapshot 1'] = `
{
  "id": 1,
  "name": "test"
}
`
```

<a id="inline-snapshots"></a>

## 内含快照

直接存储在测试文件中 :

```ts
test('inline snapshot', () => {
  const data = { foo: 'bar' }
  expect(data).toMatchInlineSnapshot()
})
```

Vitest 更新测试文件 :

```ts
test('inline snapshot', () => {
  const data = { foo: 'bar' }
  expect(data).toMatchInlineSnapshot(`
    {
      "foo": "bar",
    }
  `)
})
```

<a id="file-snapshots"></a>

## 文件快照

与明确文件相比 :

```ts
test('render html', async () => {
  const html = renderComponent()
  await expect(html).toMatchFileSnapshot('./expected/component.html')
})
```

<a id="snapshot-hints"></a>

## 抓图提示

添加描述性提示 :

```ts
test('multiple snapshots', () => {
  expect(header).toMatchSnapshot('header')
  expect(body).toMatchSnapshot('body content')
  expect(footer).toMatchSnapshot('footer')
})
```

<a id="object-shape-matching"></a>

## 对象形状匹配

匹配部分结构 :

```ts
test('shape snapshot', () => {
  const data = { 
    id: Math.random(), 
    created: new Date(),
    name: 'test' 
  }
  
  expect(data).toMatchSnapshot({
    id: expect.any(Number),
    created: expect.any(Date),
  })
})
```

<a id="error-snapshots"></a>

## 抓图出错

```ts
test('error message', () => {
  expect(() => {
    throw new Error('Something went wrong')
  }).toThrowErrorMatchingSnapshot()
})

test('inline error', () => {
  expect(() => {
    throw new Error('Bad input')
  }).toThrowErrorMatchingInlineSnapshot(`[Error: Bad input]`)
})
```

<a id="updating-snapshots"></a>

## 更新快照

```bash
# Update all snapshots
vitest -u
vitest --update

# In watch mode, press 'u' to update failed snapshots
```

In CI (`process.env.CI`), Vitest **从不写** 短片:不匹配,短片缺失,以及 **过时的快照** （已不再匹配任何测试的条目）都会导致本次运行失败。

<a id="visual--aria-snapshots-browser-mode"></a>

## Visual & ARIA  快照(浏览器模式)

```ts
import { expect, test } from 'vitest'
import { page } from 'vitest/browser' // v4: import from 'vitest/browser'

test('button looks correct', async () => {
  await expect(page.getByRole('button')).toMatchScreenshot('primary-button')
})

// ARIA snapshot — assert the accessibility tree (4.1+, experimental)
test('nav structure', async () => {
  await expect.element(page.getByRole('navigation')).toMatchAriaInlineSnapshot(`
    - navigation "Main":
      - link "Home"
  `)
})
```

<a id="custom-snapshot-matchers-41"></a>

## 自定义快照匹配器( 4. 1+)

在可混凝土上构建匹配器 `Snapshots` 帮助者来自 `vitest` (替换从 `jest-snapshot`):

```ts
import { expect, Snapshots } from 'vitest'

const { toMatchSnapshot, toMatchInlineSnapshot } = Snapshots

expect.extend({
  toMatchTrimmedSnapshot(received: string, length: number) {
    return toMatchSnapshot.call(this, received.slice(0, length))
  },
  toMatchTrimmedInlineSnapshot(received: string, inlineSnapshot?: string) {
    return toMatchInlineSnapshot.call(this, received.slice(0, 10), inlineSnapshot)
  },
})
```

内含的快照字符串必须是 **last** 参数。文件快照匹配器必须是 `async`.

<a id="custom-serializers"></a>

## 自定义序列器

添加自定义快照格式 :

```ts
expect.addSnapshotSerializer({
  test(val) {
    return val && typeof val.toJSON === 'function'
  },
  serialize(val, config, indentation, depth, refs, printer) {
    return printer(val.toJSON(), config, indentation, depth, refs)
  },
})
```

或者通过配置:

```ts
// vitest.config.ts
defineConfig({
  test: {
    snapshotSerializers: ['./my-serializer.ts'],
  },
})
```

<a id="snapshot-format-options"></a>

## 快照格式选项

```ts
defineConfig({
  test: {
    snapshotFormat: {
      printBasicPrototype: false, // Don't print Array/Object prototypes (Vitest default)
      escapeString: false,
      printShadowRoot: true,      // v4 default: custom elements print their shadow root
    },
  },
})
```

<a id="concurrent-test-snapshots"></a>

## 同步测试快照

使用上下文的预期 :

```ts
test.concurrent('concurrent 1', async ({ expect }) => {
  expect(await getData()).toMatchSnapshot()
})

test.concurrent('concurrent 2', async ({ expect }) => {
  expect(await getOther()).toMatchSnapshot()
})
```

<a id="snapshot-file-location"></a>

## 抓图文件位置

Default: `__snapshots__/<test-file>.snap`

Customize:

```ts
defineConfig({
  test: {
    resolveSnapshotPath: (testPath, snapExtension) => {
      return testPath.replace('__tests__', '__snapshots__') + snapExtension
    },
  },
})
```

<a id="key-points"></a>

## 要点

- 将快照文件提交版本控制
- 审查代码审查中的快照更改
- 在一个测试中使用多个快照的提示
- Use `toMatchFileSnapshot` 大型产出HTML, JSON)
- 测试文件中的内置快照自动更新
- 使用上下文 `expect` 用于同时进行的试验
- CI 失败于过时的快照; 用它清除 `--update`
- v4 打印自定义元素阴影根; 禁用通过 `snapshotFormat.printShadowRoot: false`

<!-- 
来源参考：
- https://vitest.dev/guide/snapshot.html
- https://vitest.dev/api/expect.html#tomatchsnapshot
- https://vitest.dev/guide/browser/aria-snapshots
-->
