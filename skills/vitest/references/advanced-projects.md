---
name: projects-workspaces
description: "单体和不同测试类型的多项目配置"
---

<a id="projects"></a>

# 项目

在同一Vitest进程中运行不同的测试配置.

<a id="v5-config-inheritance--nested-projects"></a>

## v5 配置继承和嵌入式项目

- **默认内置工程继承 root 配置** — `extends` 现在默认为 `true`,因此根 Vite 选项(`plugins`, `resolve.alias`)和测试选项是继承的。 `setupFiles` 后附,而不是替换。 `extends: false`,或从其它文件中继承到 `extends: './vitest.shared.ts'`。作为配置引用的项目 files/directories 仍然不会继承根部.
- **引用的配置文件可以声明自己的文件 `projects`** ——这种配置起到集装箱的作用,提供*记名项目* `app (unit)`, `app (e2e)`等。在 v4 中,一个引用的配置 `projects` 字段被默默地忽略了,所以审计合并了吸引一个字段的配置.
- **内置工程默认共享声明配置的 Vite 服务器** ([`sharedViteServer`](core-config.md)) —— 声明配置运行一次, 所以插件 `config` 钩子不再运行于每个工程。 一个项目只有在更改 Vite 配置时才能获得自己的服务器( Name`plugins`, `alias`, `css`, `deps.optimizer`, `root`, `browser`, `mode`). Set `sharedViteServer: false` 如果一个插件必须在每个工程中重新得到证实。

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()], // inherited by every inline project (v4 needed extends: true)
  test: {
    projects: [
      { test: { name: 'unit', include: ['**/*.unit.test.ts'] } },
      // a package that declares its own projects becomes a nested container:
      './packages/app/vitest.config.ts', // -> "app (unit)", "app (e2e)", ...
    ],
  },
})
```

<a id="basic-projects-setup"></a>

## 基本项目设置

```ts
// vitest.config.ts
defineConfig({
  test: {
    projects: [
      // Glob patterns for config files
      'packages/*',
      
      // Inline config
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
          environment: 'jsdom',
        },
      },
    ],
  },
})
```

<a id="monorepo-pattern"></a>

## Monorepo 模式

```ts
defineConfig({
  test: {
    projects: [
      // Each package has its own vitest.config.ts
      'packages/core',
      'packages/cli',
      'packages/utils',
    ],
  },
})
```

软件包配置 :

```ts
// packages/core/vitest.config.ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    name: 'core',
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
})
```

<a id="different-environments"></a>

## 不同的环境

在不同环境中进行相同的测试 :

```ts
defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'happy-dom',
          root: './shared-tests',
          environment: 'happy-dom',
          setupFiles: ['./setup.happy-dom.ts'],
        },
      },
      {
        test: {
          name: 'node',
          root: './shared-tests',
          environment: 'node',
          setupFiles: ['./setup.node.ts'],
        },
      },
    ],
  },
})
```

<a id="browser--node-projects"></a>

## 浏览器 + 节点项目

```ts
defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.test.ts'],
          browser: {
            enabled: true,
            name: 'chromium',
            provider: 'playwright',
          },
        },
      },
    ],
  },
})
```

<a id="shared-configuration"></a>

## 共享配置

```ts
// vitest.shared.ts
export const sharedConfig = {
  testTimeout: 10000,
  setupFiles: ['./tests/setup.ts'],
}

// vitest.config.ts
import { sharedConfig } from './vitest.shared'

defineConfig({
  test: {
    projects: [
      {
        test: {
          ...sharedConfig,
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
        },
      },
      {
        test: {
          ...sharedConfig,
          name: 'e2e',
          include: ['tests/e2e/**/*.test.ts'],
        },
      },
    ],
  },
})
```

<a id="project-specific-dependencies"></a>

## 项目特定依赖

每个项目可以有不同的依赖关系:

```ts
defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'project-a',
          server: {
            deps: {
              inline: ['package-a'],
            },
          },
        },
      },
    ],
  },
})
```

<a id="running-specific-projects"></a>

## 运行特定项目

```bash
# Run specific project (v5 adds the -p shorthand)
vitest --project unit
vitest -p integration

# Multiple projects / wildcards
vitest --project unit --project e2e
vitest --project="packages*"

# Exclude a project
vitest --project="!browser"

# Nested projects: --project matches the prefix
vitest -p app                 # every project of the "app" config
vitest -p "app (unit)"        # just one nested project
```

<a id="providing-values-to-projects"></a>

## 向项目提供价值

从配置到测试共享值 :

```ts
// vitest.config.ts
defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'staging',
          provide: {
            apiUrl: 'https://staging.api.com',
            debug: true,
          },
        },
      },
      {
        test: {
          name: 'production',
          provide: {
            apiUrl: 'https://api.com',
            debug: false,
          },
        },
      },
    ],
  },
})

// In tests, use inject
import { inject } from 'vitest'

test('uses correct api', () => {
  const url = inject('apiUrl')
  expect(url).toContain('api.com')
})
```

<a id="with-fixtures"></a>

## 带固定器

```ts
const test = base.extend({
  apiUrl: ['/default', { injected: true }],
})

test('uses injected url', ({ apiUrl }) => {
  // apiUrl comes from project's provide config
})
```

<a id="per-project-pool--isolation-v4"></a>

## 每个项目池和隔离(v4)

自从v4池子重修,隔离,平行主义,和节点 CLI 选项可以设置 **每个项目**:

```ts
defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          isolate: false,                 // fast, non-isolated unit tests
          exclude: ['**/*.integration.test.ts'],
        },
      },
      {
        test: {
          name: 'sequential',
          include: ['**/*.sequential.test.ts'],
          fileParallelism: false,         // run these files one at a time
        },
      },
      {
        test: {
          name: 'staging',
          execArgv: ['--env-file=.env.staging'], // per-project Node flags
        },
      },
    ],
  },
})
```

<a id="global-setup-per-project"></a>

## 每个项目的全球设置

```ts
defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'with-db',
          globalSetup: ['./tests/db-setup.ts'],
        },
      },
    ],
  },
})
```

<a id="key-points"></a>

## 要点

- 项目运行于相同的虚拟进程( 替换已删除的项目) `workspace` option)
- 每个项目都有不同的环境、池子、隔离和配置
- 单列波包使用 glob 模式
- 运行特定项目 `--project` (支持通配符和 `!` exclusion)
- Use `provide` 将配置值注入测试中
- 内置项目默认继承 root 配置( v5) `extends: true`); set `extends: false` 选择退出
- 声明的参考配置 `projects` 提供嵌入式项目(`name (child)`)

<!-- 
来源参考：
- https://vitest.dev/guide/projects.html
-->
