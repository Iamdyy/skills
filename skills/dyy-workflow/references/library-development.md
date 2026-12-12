---
name: library-development
description: "使用 tsdown 构建和发布 TypeScript 库。适用于创建 npm 包、配置库打包或设置 package.json 的 exports 字段。"
---

<a id="library-development"></a>

# 图书馆发展

| Aspect | Choice |
|--------|--------|
| Bundler | ⁇   ⁇ |
| Output | Pure ESM 仅(无) CJS) |
| DTS | 通过 tsdown 生成 |
| Exports | 通过tsdown自动生成 |
| 软件包验证 | publint (通过tsdown) (英语). |
| Publishing | npm 受托出版(OIDC 从。 CI |

<a id="tsdown-configuration"></a>

## tsown 配置

启用这些选项时使用 tssdown :

```ts
// tsdown.config.ts
import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  exports: true,
  publint: true,
})
```

| Option | Value | 用途 |
|--------|-------|---------|
| `format` | `['esm']` | Pure ESM,无普通JS |
| `dts` | `true` | Generate `.d.ts` 文件 |
| `exports` | `true` | 自动更新 `exports` 输入字段 `package.json` |
| `publint` | `true` | Validate `package.json`/`exports` 在每个构建产物上(要求) `publint` dev 依赖性) |

<a id="multiple-entry-points"></a>

### 多个条目点

```ts
export default defineConfig({
  entry: [
    'src/index.ts',
    'src/utils.ts',
  ],
  format: ['esm'],
  dts: true,
  exports: true,
})
```

The `exports: true` 选项自动生成 `exports` 输入字段 `package.json` 运行时 `tsdown`.

---

<a id="api-stability"></a>

## API 稳定性

对于已出版的图书馆,请锁定公众 API 表面如此意外的中断更改在代码审查中以 diff 形式出现 。

| Tool | 用途 |
|------|---------|
| [`tsnapi`](https://github.com/antfu/tsnapi) | 快照 运行 出口+ 类型 声明提交 `.snapshot.js` / `.snapshot.d.ts` 通过 Vitest 文件 |
| [`tsdown-stale-guard`](https://github.com/antfu-collective/tsdown-stale-guard) | 记录构建 input/output 运行在坚固的构建产物上,测试会很快失败 |

将两者都安装为 dev 依赖关系 。 Wire `tsdown-stale-guard` 作为 tsdown 插件,所以每个构建记录其散列 :

```ts
// tsdown.config.ts
import { defineConfig } from 'tsdown'
import { StaleGuardRecorder } from 'tsdown-stale-guard'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  exports: true,
  plugins: [
    StaleGuardRecorder(),
  ],
})
```

给大众拍片 API . . . . . . . . tsdown/Rolldown 插件, 因此构建配置仍注重构建。 每个文件门本身通过每个文件在新建的构建上 `beforeAll(guardStaleBuild)` 所以,提交者 `dist/` 永远不能从源头漂移:

```ts
// test/api.test.ts (single package)
import { beforeAll } from 'vitest'
import { snapshotApiPerEntry } from 'tsnapi/vitest'
import { guardStaleBuild } from 'tsdown-stale-guard'

beforeAll(async () => {
  await guardStaleBuild()
})

await snapshotApiPerEntry(new URL('..', import.meta.url).pathname)
```

对于单簧管, 包 `describePackagesApiSnapshots()` in a `describe` 因此,每套套装的套装 共享一个单一的 Stale-building门:

```ts
// test/api.test.ts (monorepo, run from root)
import { beforeAll, describe } from 'vitest'
import { describePackagesApiSnapshots } from 'tsnapi/vitest'
import { guardStaleBuild } from 'tsdown-stale-guard'

describe('packages api', async () => {
  beforeAll(async () => {
    await guardStaleBuild()
  })

  await describePackagesApiSnapshots()
})
```

<a id="updating-snapshots"></a>

### 更新快照

确认 API 变更符合预期后，重新构建并一次更新两份快照：

```bash
nr build           # regenerates dist/ and the stale-guard hash
nr test -u         # updates the .snapshot.js / .snapshot.d.ts files
```

---

## package.json

纯度所需字段 ESM 库 :

```json
{
  "type": "module",
  "sideEffects": false,
  "types": "./dist/index.d.mts",
  "files": ["dist"],
  "scripts": {
    "build": "tsdown",
    "dev": "tsdown --watch",
    "lint": "eslint --cache",
    "typecheck": "tsc",
    "knip": "knip",
    "test": "pnpm run build && vitest",
    "ci": "pnpm run lint && pnpm run typecheck && pnpm run knip && pnpm run test --run",
    "prepack": "nr build",
    "release": "bumpp"
  }
}
```

The `exports` 字段由 tsdown 管理,当 `exports: true`. Use `bumpp -r` 在单簧管。

<a id="prepack-script"></a>

### 预包装脚本

在每个公共软件包中,添加 `"prepack": "nr build"` to `scripts`。这将确保软件包在发布前自动构建(例如,运行时) `npm publish` or `pnpm publish`)这可以防止意外地出版废品或缺失的构建产物.

<a id="releasing"></a>

### 发布

Run `nr ci` 首先,它必须过去。 `nr release`: `bumpp` 键动版本、提交、标记和推动。 `v*` 标记触发器 `release.yml`,通过npm信任的出版建立和出版(OIDC。在初始软件包创建后不要从本地机器上发布;参见 [设置](setting-up.md#publishing-with-npm-trusted-publishing-oidc).
