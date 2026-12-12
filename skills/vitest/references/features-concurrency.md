---
name: concurrency-parallelism
description: "并行试验、平行执行和硬化"
---

<a id="concurrency--parallelism"></a>

# 货币并行主义( A)

<a id="file-parallelism"></a>

## 文件并行主义

默认情况下, Vitest 在工人之间并行运行测试文件 :

```ts
defineConfig({
  test: {
    // Run files in parallel (default: true)
    fileParallelism: true,
    
    // Max concurrent workers (v4: replaces maxThreads/maxForks; minWorkers removed)
    maxWorkers: 4,
    
    // Pool type: 'forks' (default), 'threads', 'vmForks', 'vmThreads'
    pool: 'forks',
  },
})
```

> **v4 游泳池重修工作 :** `poolOptions` 已删除 —— 所有池设置现在都是顶级 。 `singleThread`/`singleFork` become `maxWorkers: 1, isolate: false`. VM `memoryLimit` is `vmMemoryLimit`。这些现在可以设定 **每个项目**.

<a id="concurrent-tests"></a>

## 同时进行测试

在文件内并行运行测试 :

```ts
// Individual concurrent tests
test.concurrent('test 1', async ({ expect }) => {
  expect(await fetch1()).toBe('result')
})

test.concurrent('test 2', async ({ expect }) => {
  expect(await fetch2()).toBe('result')
})

// All tests in suite concurrent
describe.concurrent('parallel suite', () => {
  test('test 1', async ({ expect }) => {})
  test('test 2', async ({ expect }) => {})
})
```

**Important:** Use `{ expect }` 从上下文中选择同时进行测试。

<a id="opting-out-of-concurrency"></a>

## 选择货币

`test.sequential`/`describe.sequential` were **在v5中删除**. Use `{ concurrent: false }`:

```ts
describe.concurrent('mostly parallel', () => {
  test('parallel 1', async () => {})

  // Opt this test out of inherited concurrency
  test('must run alone', { concurrent: false }, async () => {})
})

// Or an entire suite
describe('sequential suite', { concurrent: false }, () => {
  test('first', () => {})
  test('second', () => {})
})
```

Set `sequence.concurrent: true` 以默认方式同时进行所有测试。

<a id="max-concurrency"></a>

## 最大货币

限制同时进行的测试 :

```ts
defineConfig({
  test: {
    maxConcurrency: 5, // Max concurrent tests per file
  },
})
```

<a id="isolation"></a>

## 隔离

默认情况下, 每个文件都会在孤立环境中运行 :

```ts
defineConfig({
  test: {
    // Disable isolation for faster runs (less safe)
    isolate: false,
  },
})
```

<a id="sharding"></a>

## 分片

将测试分解到机器上 :

```bash
# Machine 1
vitest run --shard=1/3

# Machine 2
vitest run --shard=2/3

# Machine 3
vitest run --shard=3/3
```

<a id="ci-example-github-actions"></a>

### CI 示例( GitHub 动作)

```yaml
jobs:
  test:
    strategy:
      matrix:
        shard: [1, 2, 3]
    steps:
      - run: vitest run --shard=${{ matrix.shard }}/3 --reporter=blob
      
  merge:
    needs: test
    steps:
      - run: vitest --merge-reports --reporter=junit
```

<a id="merge-reports"></a>

### 合并报表

```bash
# Each shard outputs blob
vitest run --shard=1/3 --reporter=blob --coverage
vitest run --shard=2/3 --reporter=blob --coverage

# Merge all blobs
vitest --merge-reports --reporter=json --coverage
```

<a id="test-sequence"></a>

## 测试序列

控制测试命令 :

```ts
defineConfig({
  test: {
    sequence: {
      // Run tests in random order
      shuffle: true,
      
      // Seed for reproducible shuffle
      seed: 12345,
      
      // Hook execution order
      hooks: 'stack', // 'stack', 'list', 'parallel'
      
      // All tests concurrent by default
      concurrent: true,

      // Order projects/groups run in (3.2+); lower runs first
      groupOrder: 0,
    },
  },
})
```

<a id="shuffle-tests"></a>

## 洗牌测试

随机捕捉隐藏的依赖性 :

```ts
// Via CLI
vitest --shuffle

// Per suite
describe.shuffle('random order', () => {
  test('test 1', () => {})
  test('test 2', () => {})
  test('test 3', () => {})
})
```

<a id="pools-v4"></a>

## 执行池（v4）

`poolOptions` 已被删除; 池设置现在是顶级的, 可以设置每个工程 :

```ts
defineConfig({
  test: {
    pool: 'forks',     // 'forks' (default) | 'threads' | 'vmForks' | 'vmThreads'
    maxWorkers: 8,
    isolate: true,     // threads/forks only; vm* pools are always isolated
    vmMemoryLimit: '512MB',
  },
})
```

每个项目 parallelism/isolation 设置,参见 [高级项目](advanced-projects.md).

<a id="bail-on-failure"></a>

## 失败时保释

第一次失败后停止 :

```bash
vitest --bail 1    # Stop after 1 failure
vitest --bail      # Stop on first failure (same as --bail 1)
```

<a id="key-points"></a>

## 要点

- 默认平行运行的文件( E)`pool: 'forks'`; 在一个文件内按顺序运行测试,除非 `.concurrent`
- `concurrent` 只能加速测试 **await** (I/O; 计时器); 纯同步测试仍然阻碍线程
- 总是使用上下文 `expect` 在同时进行的试验中
- Use `{ concurrent: false }` (not `.sequential`) 选择退出
- `maxWorkers` (not `maxThreads`/`maxForks`); `poolOptions` 在 v4 中删除
- 硬化分裂测试 CI 机器; `--merge-reports` 结合blob 结果

<!-- 
来源参考：
- https://vitest.dev/guide/parallelism.html
- https://vitest.dev/guide/improving-performance.html
-->
