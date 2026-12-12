---
name: antfu-eslint-config
description: "Configuring @antfu/eslint-config 用于框架支持、格式化器和规则覆盖。在添加时使用 React/Vue/Svelte/Astro 支持、定制规则或设置 VS 代码整合."
---

# @antfu/eslint-config

处理林化和格式化(不需要Pretier). Auto-detects TypeScript and Vue.

**Style**:单引号,无分号,排序的导入, digling 逗号.

<a id="configuration-options"></a>

## 配置选项

```js
import antfu from '@antfu/eslint-config'

export default antfu({
  // Project type: 'lib' for libraries, 'app' (default) for applications
  type: 'lib',

  // Enforce pnpm catalogs / workspace settings in package.json
  pnpm: true,

  // Always on: catch redundant, duplicated, AI-style code
  antislop: true,

  // Global ignores (extends defaults, doesn't override)
  ignores: ['**/fixtures', '**/dist'],

  // Stylistic options
  stylistic: {
    indent: 2,        // 2, 4, or 'tab'
    quotes: 'single', // or 'double'
  },

  // Framework support (auto-detected, but can be explicit)
  typescript: true,
  vue: true,

  // Disable specific language support
  jsonc: false,
  yaml: false,
})
```

## Antislop

```js
export default antfu({
  antislop: true,
})
// Requires: pnpm add -D eslint-plugin-slop eslint-plugin-sonarjs
```

Enables [`eslint-plugin-slop`](https://github.com/antfu/eslint-plugin-slop) 加上经整理的子集 `eslint-plugin-sonarjs` 以冗余和重复的代码为目标,并明确禁止 `any` 当 TypeScript 启用时。在每个工程上启用它;当它标记代码时,简化代码而不是取消规则。

切换插件或范围检查到最近的更改 :

```js
export default antfu({
  antislop: {
    sonarjs: false,
    slop: {
      inspection: { mode: 'recent-changes', tracebackCommits: 5 },
    },
  },
})
```

林特斯一次看到一个文件,所以把它配上 [Knip](https://knip.dev) 未使用时间 files/exports/dependencies (并) `jscpd` 需要时,用于交叉文件复制。

<a id="framework-support"></a>

## 框架支助

### Vue

Vue 无障碍 :

```js
export default antfu({
  vue: {
    a11y: true
  },
})
// Requires: pnpm add -D eslint-plugin-vuejs-accessibility
```

### React

```js
export default antfu({
  react: true,
})
// Requires: pnpm add -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
```

### Next.js

```js
export default antfu({
  nextjs: true,
})
// Requires: pnpm add -D @next/eslint-plugin-next
```

### Svelte

```js
export default antfu({
  svelte: true,
})
// Requires: pnpm add -D eslint-plugin-svelte
```

### Astro

```js
export default antfu({
  astro: true,
})
// Requires: pnpm add -D eslint-plugin-astro
```

### Solid

```js
export default antfu({
  solid: true,
})
// Requires: pnpm add -D eslint-plugin-solid
```

### UnoCSS

```js
export default antfu({
  unocss: true,
})
// Requires: pnpm add -D @unocss/eslint-plugin
```

<a id="formatters-css-html-markdown"></a>

## 格式化工具（CSS、HTML、Markdown）

对于文件 ESLint 不处理本地文件 :

```js
export default antfu({
  formatters: {
    css: true,      // Format CSS, LESS, SCSS (uses Prettier)
    html: true,     // Format HTML (uses Prettier)
    markdown: 'prettier' // or 'dprint'
  }
})
// Requires: pnpm add -D eslint-plugin-format
```

<a id="rule-overrides"></a>

## 规则覆盖

<a id="global-overrides"></a>

### 全局覆盖

```js
export default antfu(
  {
    // First argument: antfu config options
  },
  // Additional arguments: ESLint flat configs
  {
    rules: {
      'style/semi': ['error', 'never'],
    },
  }
)
```

<a id="per-integration-overrides"></a>

### 每集覆盖

```js
export default antfu({
  vue: {
    overrides: {
      'vue/operator-linebreak': ['error', 'before'],
    },
  },
  typescript: {
    overrides: {
      'ts/consistent-type-definitions': ['error', 'interface'],
    },
  },
})
```

<a id="file-specific-overrides"></a>

### 文件特定覆盖

```js
export default antfu(
  { vue: true, typescript: true },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/operator-linebreak': ['error', 'before'],
    },
  }
)
```

<a id="plugin-prefix-renaming"></a>

## 插件前缀重命名

用于一致性的配置重命名插件前缀 :

| 新建前缀 | Original |
|------------|----------|
| `ts/*` | `@typescript-eslint/*` |
| `style/*` | `@stylistic/*` |
| `import/*` | `import-lite/*` |
| `node/*` | `n/*` |
| `yaml/*` | `yml/*` |
| `test/*` | `vitest/*` |
| `next/*` | `@next/next` |

使用新的前缀时, 将规则凌驾于或解除规则之上 :

```ts
// eslint-disable-next-line ts/consistent-type-definitions
type Foo = { bar: 2 }
```

<a id="type-aware-rules"></a>

## 类型智能规则

启用类型脚本类型检查 :

```js
export default antfu({
  typescript: {
    tsconfigPath: 'tsconfig.json',
  },
})
```

<a id="config-composer-api"></a>

## 配置编译器 API

灵活成分的链式方法:

```js
export default antfu()
  .prepend(/* configs before main */)
  .override('antfu/stylistic/rules', {
    rules: {
      'style/generator-star-spacing': ['error', { after: true, before: false }],
    }
  })
  .renamePlugins({
    'old-prefix': 'new-prefix',
  })
```

<a id="less-opinionated-mode"></a>

## 减旁观模式

禁用安东尼最有见解的规则:

```js
export default antfu({
  lessOpinionated: true
})
```

<a id="pre-commit-setup"></a>

## 提交前设置

```json
{
  "scripts": {
    "prepare": "git config core.hooksPath .githooks && simple-git-hooks && skills-npm"
  },
  "simple-git-hooks": {
    "pre-commit": "pnpm i --frozen-lockfile --ignore-scripts --offline && pnpm run ci && pnpx nano-staged"
  },
  "nano-staged": {
    "*": "eslint --fix --no-warn-ignored"
  }
}
```

```bash
pnpm add -D nano-staged simple-git-hooks skills-npm
```

钩子是满的 `ci` 脚本(lint,typecheck, knip, test)在自动固定舞台文件之前,所以一个提交永远不会用红色的检查着陆.

<a id="vs-code-settings"></a>

## VS 代码设置

添加为 `.vscode/settings.json`:

```jsonc
{
  "prettier.enable": false,
  "editor.formatOnSave": false,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "never"
  },
  "eslint.rules.customizations": [
    { "rule": "style/*", "severity": "off", "fixable": true },
    { "rule": "format/*", "severity": "off", "fixable": true },
    { "rule": "*-indent", "severity": "off", "fixable": true },
    { "rule": "*-spacing", "severity": "off", "fixable": true },
    { "rule": "*-spaces", "severity": "off", "fixable": true },
    { "rule": "*-order", "severity": "off", "fixable": true },
    { "rule": "*-dangle", "severity": "off", "fixable": true },
    { "rule": "*-newline", "severity": "off", "fixable": true },
    { "rule": "*quotes", "severity": "off", "fixable": true },
    { "rule": "*semi", "severity": "off", "fixable": true }
  ],
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact",
    "vue",
    "html",
    "markdown",
    "json",
    "jsonc",
    "yaml",
    "toml",
    "xml",
    "astro",
    "svelte",
    "css",
    "less",
    "scss"
  ]
}
```

<!-- 
来源参考：
- https://github.com/antfu/eslint-config
- https://raw.githubusercontent.com/antfu/eslint-config/refs/heads/main/README.md
-->
