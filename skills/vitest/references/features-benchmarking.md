---
name: benchmarking
description: "用 v5 板凳测试文本固定( Tinybench) 编写基准"
---

<a id="benchmarking-v5"></a>

# 性能基准测试（v5）

在v5中,基准 API 已重写 : `bench` is **不再是顶级导入**这是一个 [测试文本固定](features-context.md) 常规内使用的 `test()`,仅在匹配的文件中提供 `benchmark.include` (default `**/*.{bench,benchmark}.?(c|m)[jt]s?(x)`基准的动力来自: [Tinybench](https://github.com/tinylibs/tinybench).

<a id="defining--running"></a>

## 定义运行( R)

```ts
import { expect, test } from 'vitest'

test('parse performance', async ({ bench }) => {
  // bench() registers; .run() executes and returns the result
  const result = await bench('parse', () => {
    const data = JSON.parse('{"key":"value"}')
    use(data) // consume the result — engines may eliminate dead code
  }).run()

  expect(result.throughput.mean).toBeGreaterThan(10_000)
})
```

运行基准 :

```bash
vitest bench           # only benchmarks (implicitly enables them)
vitest bench parser    # filter by filename
vitest bench -t JSON   # filter by test name
```

Set `benchmark: { enabled: true }` 在一个单独的孤立小组中进行定期测试。

<a id="comparing-implementations"></a>

## 比较执行情况

```ts
test('compare parsers', async ({ bench }) => {
  const result = await bench.compare(
    bench('JSON.parse', () => { JSON.parse(input) }),
    bench('custom', { beforeEach: () => reset() }, () => { customParse(input) }),
    { iterations: 100, time: 1000 }, // shared Tinybench options (last arg)
  )

  // Assertion matchers (delta avoids flaky failures)
  expect(result.get('JSON.parse')).toBeFasterThan(result.get('custom'), { delta: 0.1 })
  expect(result.get('custom')).toBeSlowerThan(result.get('JSON.parse'))
})
```

`bench.compare` 交互迭代以减少环境偏差,并在测试后打印一个比较表。

<a id="storing--replaying-baselines"></a>

## 存储和重放基线

```ts
test('compare against baseline', async ({ bench }) => {
  await bench.compare(
    bench('current', { writeResult: './benchmarks/parse.json' }, () => parse(input)),
    bench.from('previous', './benchmarks/parse.json'),       // reads a stored result, no run
    bench.from('remote', () => fetch(url).then(r => r.json())),
  )
})
```

- `writeResult` 覆盖 JSON  在每次成功运行(没有跳过时)上的文件。
- `bench.from(name, source)` 读取存储结果而不引用任何函数。
- 多项目工作空间,通过 `{ perProject: true }` 和使用情况 `${projectName}` in `writeResult` 用于收集跨项目比较表的路径。

<a id="stability-notes"></a>

## 稳定说明

- 基准文件按顺序运行,绝不平行; `retry` 页:1 `delta` 选项可以减少碎片。
- 假设结果在长椅内fn - JS 引擎取消了无副作用代码。
- 在节点模式中,每个导入的绑定都通过Vite的模块运行器获取器;在本地存储热引用(`const _parse = parse`),将已建软件包作为基准,或禁用 `experimental.viteModuleRunner` 做长椅项目

<a id="custom-provider-experimental"></a>

## 自定义提供者( 实验性)

用指针替换内置的 Tinybench 引擎 `benchmark.provider` 在默认导出执行的模块中 `BenchmarkProvider`:

```ts
defineConfig({ test: { benchmark: { provider: './benchmark-provider.ts' } } })
```

<a id="v5-migration"></a>

## 迁移到 v5

- `bench` 顶级导入_ `({ bench })` 从测试上下文
- `bench.skip/only/todo` 已删除 + 使用 `test.skip/only/todo` 在周围的测试中
- `benchmark.reporters`/`outputFile`/`compare`/`outputJson` and `--compare`/`--outputJson` 已删除 + 使用 `--reporter=json --outputFile` (JSON  现在有一个 `benchmarks` field)

<a id="key-points"></a>

## 要点

- 基准 `*.bench.ts` 文件并运行在内部 `test()` via `{ bench }`
- Use `bench.compare` + `toBeFasterThan`/`toBeSlowerThan` (with `delta`相对perf ()
- 持久性基线 `writeResult` 重放时使用 `bench.from`

<!--
来源参考：
- https://vitest.dev/guide/benchmarking
- https://vitest.dev/guide/test-context#bench
-->
