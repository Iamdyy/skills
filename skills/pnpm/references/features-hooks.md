---
name: pnpm-hooks
description: "自定义分辨率、配置、包装和获取 .pnpmfile.mjs 钩子、查找器和自定义 resolvers/fetchers"
---

<a id="pnpm-hooks-pnpmfilemjs"></a>

# pnpm Hooks (.pnpmfile.mjs) (英语).

pnpm 钩子自定义安装。 声明它们为 `.pnpmfile.mjs` (ESM,首选)或 `.pnpmfile.cjs` (CommonJS),位于锁文件(单列波的工作空间根)旁边.

> 现代格式使用 ESM `export const hooks = { ... }`。旧的通用JS `module.exports = { hooks }` 还在工作 `.pnpmfile.cjs`.

<a id="setup"></a>

## 配置

```js title=".pnpmfile.mjs"
export const hooks = {
  readPackage,
  afterAllResolved,
  updateConfig,
  beforePacking,
}
```

<a id="hook-reference"></a>

## 钩号引用

| Hook | When | Use |
|------|------|-----|
| `readPackage(pkg, ctx)` | 在对依赖性清单进行解析后 | 变异依赖性 `package.json` (影响决议) |
| `afterAllResolved(lockfile, ctx)` | 解决后 | 在锁文件被写入前先修改它 |
| `updateConfig(config)` | 安装前 | 变异 pnpm 的设置( 与配置依赖关系关系大) |
| `beforePacking(pkg, dir, context)` | 在此之前 `pnpm pack`/`publish` 防弹球 | 自定义 **已出版** 仅显示 |
| `preResolution(opts, logger)` | 在读取锁文件后, 在解析器前 | 变异 `opts.wantedLockfile`/`currentLockfile` 已经到位 |
| `importPackage(dir, opts)` | 写入节点模块时 | **删除(v12.0.0)** - 以警告忽略;使用 `packageImportMethod` |
| `filterLog(log)` | 每个日志条目 | **deprecated/ignored (v12.0.0)** ——使用 `loglevel` 换成 |

## readPackage

在解析前调用每个软件包。 常见的用途 :

```js title=".pnpmfile.mjs"
function readPackage(pkg, context) {
  // Add a missing peer dependency
  if (pkg.name === 'some-broken-package') {
    pkg.peerDependencies = { ...pkg.peerDependencies, react: '*' }
  }
  // Pin a transitive version
  if (pkg.dependencies?.lodash) pkg.dependencies.lodash = '^4.17.21'
  // Drop a problematic optional dep
  delete pkg.optionalDependencies?.fsevents
  // Replace a deprecated dep
  if (pkg.dependencies?.['old-pkg']) {
    pkg.dependencies['new-pkg'] = pkg.dependencies['old-pkg']
    delete pkg.dependencies['old-pkg']
  }
  return pkg
}

export const hooks = { readPackage }
```

> 突变不写入磁盘; 它们只影响分辨率 。 pnpm 在锁文件中记录了 pnpm 文件的校验和, 当它改变时, 重新解析会影响依赖性 。 `?.` (e.g. `pkg.version?.startsWith`). Removing `scripts` 这里是的 **not** 停止构建 - 使用 `allowBuilds` 设置。要坚持更改依赖文件,请使用 `pnpm patch`.

## updateConfig

在程序上修改 pnpm 自己的设置—— 当在配置依赖中运出时最强大, 因此设置在 repos 中共享 。

```js title=".pnpmfile.mjs"
export const hooks = {
  updateConfig(config) {
    return Object.assign(config, {
      enablePrePostScripts: false,
      optimisticRepeatInstall: true,
      resolutionMode: 'lowest-direct',
      verifyDepsBeforeRun: 'install',
    })
  }
}
```

```js
// Add a catalog entry from a plugin
export const hooks = {
  updateConfig(config) {
    config.catalogs.default ??= {}
    config.catalogs.default['is-odd'] = '1.0.0'
    return config
  }
}
```

> Since v12.4.1, `config` 是那个 **resolved** 配置( 每个设置 pnpm 都会从 `.npmrc`, CLI,和默认值;没有未设置的密钥,不是 `null`)它也携带着 `registriesByScope` (范围) 登记 URL; 重写以重定向抓取)和 `configByUri` (登记) URI  自 v12.3. 0 起, pnpm 文件被更多命令装入( ) 。`run`, `exec`, `rebuild`,脚本快捷键, `link`, `outdated`, `import`, `pack`, `publish`, `stage publish`), so `updateConfig` 设置如 `extraEnv`/`extraBinPaths` 到达产卵过程 和钩子提供的目录 解析在包的时间。

<a id="registry-routing-and-command-line-precedence"></a>

#### 登记路线和命令线优先

Returning `registriesByScope` 替换路由图:省略范围使用其 `default` (或上一个主要包注册表);内置 `@jsr` 路径除非被覆盖,否则会停留。 `...config.registriesByScope` 以保留已有的路径。返回 `registries` 键是 `registries` 设置(每个密钥合并),而不是路径图。自 v12.8 以来,命令行上给出的设置(`--registry`, `--store-dir`, `--config.<key>`, `--no-optional`,) 胜: 钩子看见它们, 但pnpm 返回后恢复它们。 重写 `registriesByScope` 不影响命令线上给出的路径。

## beforePacking

自定义最终在公布的柏油球中而不触碰本地的列表 `package.json`.

```js title=".pnpmfile.mjs"
export const hooks = {
  beforePacking(pkg, dir, context) {   // dir: project being packed; context.log(msg) for debug log
    delete pkg.devDependencies
    pkg.main = './dist/index.js'
    return pkg
  }
}
```

## preResolution

只有位置变化到 `options.wantedLockfile`/`currentLockfile` 计数; 忽略返回值, 而丢弃或留下无效锁文件的钩子会失败安装。 使用 `--frozen-lockfile` 已更改的通缉锁文件将对照清单检查。 `logger.info(msg)`/`logger.warn(msg)` 打印信息。

```js title=".pnpmfile.mjs"
export const hooks = {
  preResolution({ wantedLockfile }, logger) {
    delete wantedLockfile.importers?.['.']   // re-resolve root deps
    logger.info('Dropped locked root dependencies')
  },
}
```

## afterAllResolved

```js title=".pnpmfile.mjs"
export const hooks = {
  afterAllResolved(lockfile, context) {
    context.log(`Resolved ${Object.keys(lockfile.packages || {}).length} packages`)
    return lockfile
  }
}
```

<a id="finders-pnpm-list--why"></a>

## 查找器( pnpm 列表 / 为什么)

自定义通过 `--find-by`:

```js title=".pnpmfile.mjs"
export const finders = {
  react17: (ctx) => ctx.readManifest().peerDependencies?.react === '^17.0.0'
}
```

```bash
pnpm why --find-by=react17
pnpm list --find-by=react17 --find-by=other   # repeatable; matches if any finder matches
```

<a id="custom-resolvers--fetchers-advanced"></a>

## 自定义解析器和获取器( 高级)

最高层注册 `resolvers`/`fetchers` 支持新的一揽子计划(例如: `my-protocol:pkg`。每个物体都是廉价的。 `canResolve`/`canFetch` 警卫加 `resolve`/`fetch`自定义解析器在内置前运行;自定义解析器 `type` 字段必须使用 `custom:` prefix.

```js title=".pnpmfile.cjs"
const resolver = {
  canResolve: (dep) => dep.alias.startsWith('@company/'),
  resolve: async (dep) => ({
    id: `${dep.alias}@${dep.bareSpecifier}`,
    resolution: { type: 'custom:cdn', cdnUrl: '...' },
  }),
}
const fetcher = {
  canFetch: (id, res) => res.type === 'custom:cdn',
  fetch: (cafs, res, opts, fetchers) =>
    fetchers.remoteTarball(cafs, { tarball: res.cdnUrl, integrity: res.integrity }, opts),
}
module.exports = { resolvers: [resolver], fetchers: [fetcher] }
```

内建取器 : `localTarball`, `remoteTarball`, `gitHostedTarball`, `git`, `directory`, `binary` (运行时存档如 Node.js。内置获取器所产生的结果必须不加修改地返回(更改) `filesMap` 拒绝; 更改 `manifest`/`requiresBuild` 忽略) - 返回 a `{ delegate }` 用于安装不同文件的信封。

> `hooks.fetchers` 在 v11 中被删除 – 使用顶级 `fetchers` 导出。

<a id="delegating-to-built-in-fetchers"></a>

### 授权给内置获取器

一个自定义的获取者可以返回一个自定义的自定义 `{ delegate }` 信封为 pnpm 指定一个完整、可获取的解析度, 以获取其内置路径( 单步; 拒绝自定义类型代表) :

```js
fetch: (cafs, resolution) => ({
  delegate: { tarball: resolution.customUrl, integrity: resolution.integrity },
})
```

> 信封对每个pnpm版本的每个分辨率都有效。pnpm 12, `cafs` 是一个手柄( 用 `storeDir` and `tempDir()`)传递给内置的 `fetchers`.

<a id="related-settings"></a>

## 相关设置

```yaml title="pnpm-workspace.yaml"
ignorePnpmfile: false                  # ignore the pnpmfile entirely
pnpmfile: ['.pnpmfile.mjs']            # local pnpmfile location(s); default falls back to .pnpmfile.cjs if no .mjs
globalPnpmfile: ~/.pnpm/global_pnpmfile.mjs
```

<a id="hooks-vs-overrides"></a>

## Hooks vs 覆盖

| | 虎克 (.pnpmfile) (中文(简体) ). | Overrides (pnpm-workspace.yaml) |
|--|-------------------|---------------------------------|
| Logic | JavaScript | 声明 |
| Scope | 任何显示字段、配置、锁文件、包装 | 版本 |
| 使用时间 | conditional/complex 修补 | 简单的版本针头 |

Prefer `overrides`/`packageExtensions` 用于简单的大小写; 用于条件逻辑,配置共享,或包装 tweaks。

<a id="key-points"></a>

## 要点

- Prefer `.pnpmfile.mjs` with `export const hooks`/`finders`/`resolvers`/`fetchers`.
- Hooks: `updateConfig` (调制设置), `beforePacking` (已公布), `preResolution`. `importPackage` 在v12中被删除。
- With `sharedWorkspaceLockfile: false`,每个项目运行自己的 pnpmfile 钩,然后是根。
- Pair `updateConfig` 要共享的配置依赖关系 settings/catalogs 横跨重担。
- `--ignore-scripts` does **not** 禁用 pnpm 文件; 使用 `ignorePnpmfile`.

<!--
来源参考：
- https://pnpm.io/pnpmfile
- https://pnpm.io/finders
- https://pnpm.io/config-dependencies
-->
