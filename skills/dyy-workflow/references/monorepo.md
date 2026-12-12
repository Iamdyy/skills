---
name: monorepo
description: "Monorepo 设置有 pnpm 工作空间、 集中化名和 Turborepo 。 在创建或管理多包寄存器时使用 。"
---

<a id="monorepo-setup"></a>

# Monorepo 设置

<a id="pnpm-workspaces"></a>

## pnpm 工作空间

使用 pnpm 工作空间进行单列管理 :

```yaml
# pnpm-workspace.yaml
packages:
  - 'packages/*'
```

<a id="scripts-convention"></a>

## 文稿公约

每个软件包中都有脚本,并使用 `-r` (复)旗在根,
启用 ESLint 缓存, 以更快地在 monorepos 中内嵌 。

```json
// root package.json
{
  "scripts": {
    "build": "pnpm run -r build",
    "test": "vitest",
    "lint": "eslint . --cache --concurrency=auto"
  }
}
```

每个包裹的 `package.json`,添加脚本。

```json
// packages/*/package.json
{
  "scripts": {
    "build": "tsdown",
    "prepack": "pnpm build"
  }
}
```

<a id="eslint-cache"></a>

## ESLint 缓存


```json
{
  "scripts": {
    "lint": "eslint . --cache --concurrency=auto"
  }
}
```

<a id="turborepo-optional"></a>

## 涡轮( 可选)

对于多包或长建时间的单体,使用涡轮管(Turborepo)进行任务管弦和缓存.

请参看用于详细配置的专用涡轮螺旋桨技能.

<a id="centralized-alias"></a>

## 集中化的异形

路径别名应该是明确和集中的——这是刻意的“已经设置的”案例。 在这些配置别名之外,偏好相对的进口;不要在代码库中喷洒临时的别名。

换个更好的 DX 横跨 Vite, Nuxt, Vitest 配置, 创建一个集中 `alias.ts` 项目根 :

```ts
// alias.ts
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, relative } from 'pathe'

const root = fileURLToPath(new URL('.', import.meta.url))
const r = (path: string) => fileURLToPath(new URL(`./packages/${path}`, import.meta.url))

export const alias = {
  '@myorg/core': r('core/src/index.ts'),
  '@myorg/utils': r('utils/src/index.ts'),
  '@myorg/ui': r('ui/src/index.ts'),
  // Add more aliases as needed
}

// Auto-update tsconfig.alias.json paths
const raw = fs.readFileSync(join(root, 'tsconfig.alias.json'), 'utf-8').trim()
const tsconfig = JSON.parse(raw)
tsconfig.compilerOptions.paths = Object.fromEntries(
  Object.entries(alias).map(([key, value]) => [key, [`./${relative(root, value)}`]]),
)
const newRaw = JSON.stringify(tsconfig, null, 2)
if (newRaw !== raw)
  fs.writeFileSync(join(root, 'tsconfig.alias.json'), `${newRaw}\n`, 'utf-8')
```

然后更新 `tsconfig.json` 以使用别名文件 :

```json
{
  "extends": [
    "./tsconfig.alias.json"
  ]
}
```

<a id="using-alias-in-configs"></a>

### 在配置中使用别名

引用所有配置文件中的集中化名 :

```ts
// vite.config.ts
import { alias } from './alias'

export default defineConfig({
  resolve: { alias },
})
```

```ts
// nuxt.config.ts
import { alias } from './alias'

export default defineNuxtConfig({
  alias,
})
```
