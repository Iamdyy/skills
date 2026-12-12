---
name: pnpm-aliases
description: "安装自定义名下的软件包, 用于版本、 叉子或选项"
---

<a id="pnpm-aliases"></a>

# pnpm 别名

pnpm 支持套件别名使用 `npm:` 协议。这使您可以在不同的名称下安装软件包,使用多个版本的同一软件包,或者替换软件包。

<a id="basic-syntax"></a>

## 基本语法

```bash
pnpm add <alias>@npm:<package>@<version>
```

In `package.json`:
```json
{
  "dependencies": {
    "<alias>": "npm:<package>@<version>"
  }
}
```

选择器窗体 : `<alias>@npm:<package>[@<version-or-tag>]`,允许的范围目标(`pnpm add babel-core@npm:@babel/core@8.0.6`。别名是写给 `package.json`; `npm:` 这里有套件化名协议,而不是一个命名的注册。要替换图表中所有位置的套件,请使用 `overrides`.

<a id="use-cases"></a>

## 使用大小写

<a id="multiple-versions-of-same-package"></a>

### 同软件包的多个版本

并肩安装不同版本 :

```json
{
  "dependencies": {
    "lodash3": "npm:lodash@3",
    "lodash4": "npm:lodash@4"
  }
}
```

Usage:
```js
import lodash3 from 'lodash3'
import lodash4 from 'lodash4'
```

<a id="replace-package-with-fork"></a>

### 用叉替换软件包

以叉子或替代物取代包件 :

```json
{
  "dependencies": {
    "original-pkg": "npm:my-fork@^1.0.0"
  }
}
```

所有进口 `original-pkg` 将决心: `my-fork`.

<a id="replace-deprecated-package"></a>

### 替换已折旧的套件

```json
{
  "dependencies": {
    "request": "npm:@cypress/request@^3.0.0"
  }
}
```

<a id="scoped-to-unscoped-or-vice-versa"></a>

### 范围到无范围(反之亦然)

```json
{
  "dependencies": {
    "vue": "npm:@anthropic/vue@^3.0.0",
    "@myorg/utils": "npm:lodash@^4.17.21"
  }
}
```

<a id="cli-usage"></a>

## CLI 用法

<a id="add-with-alias"></a>

### 添加别名

```bash
# Add lodash under alias
pnpm add lodash4@npm:lodash@4

# Add fork as original name
pnpm add request@npm:@cypress/request
```

<a id="add-multiple-versions"></a>

### 添加多个版本

```bash
pnpm add react17@npm:react@17 react18@npm:react@18
```

<a id="with-typescript"></a>

## 带有类型脚本

对于带有别名的类型分辨率,您可能需要配置类型脚本 :

```json
// tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "lodash3": ["node_modules/lodash3"],
      "lodash4": ["node_modules/lodash4"]
    }
  }
}
```

或使用( E) `@types` 带有别名的软件包 :

```json
{
  "devDependencies": {
    "@types/lodash3": "npm:@types/lodash@3",
    "@types/lodash4": "npm:@types/lodash@4"
  }
}
```

<a id="combined-with-overrides"></a>

## 与覆盖合并

强制所有过渡依赖使用别名 :

```yaml
# pnpm-workspace.yaml
overrides:
  "underscore": "npm:lodash@^4.17.21"
```

全部换掉 `underscore` 进口(包括依赖性),加罗达什。

<a id="git-and-local-aliases"></a>

## Git 和当地异名

别名使用任何有效的 pnpm 描述符 :

```json
{
  "dependencies": {
    "my-fork": "npm:user/repo#commit",
    "local-pkg": "file:../local-package"
  }
}
```

<a id="registry-aliases-registries-prefix"></a>

## 登记别名(登记) `prefix`)

与包件别名的区别:登记处 `prefix` 选择从哪一个注册簿中获取软件包。 `namedRegistries` 已贬值( 仍在读, 仅用于前缀) `registries` 不声明); 声明 `prefix` in `registries` instead.

```yaml title="pnpm-workspace.yaml"
registries:
  https://npm.work.example.com/:
    prefix: work
    scopes: ["@corp"]   # optional: also route the scope here
```

```bash
pnpm add work:@corp/lib@^2.0.0   # resolves @corp/lib against the work registry
```

内建前缀 : `gh:` (吉他软件包)和 `npmjs:` (公共npm,即使 `registry` 在代理站点数; `npm:` 两者都可以被推翻。 Auth 是从每...URL `.npmrc` 条目。保留前缀名称(`file`, `link`, `workspace`, `npm`, `jsr`, `git`, `catalog`, `http`, `pkg`, `tool`,)失败 `ERR_PNPM_RESERVED_NAMED_REGISTRY_NAME`.

前缀包注册表的软件包获得符合登记条件的锁文件密钥(`foo@work:1.0.0`) 因此,两个注册处的同名 @ version 永远不会崩溃。 锁文件引用的每个非内建前缀必须保留声明(`ERR_PNPM_MISSING_NAMED_REGISTRY`).

<a id="best-practices"></a>

## 最佳实践

1. **清除命名**: 使用说明性别名表示目的
   ```json
   "lodash-legacy": "npm:lodash@3"
   "lodash-modern": "npm:lodash@4"
   ```

2. **文档别名**:解释为什么存在别名

3. **全局替换的首选功能**: 在所有地方替换一个软件包,使用 `overrides` (in `pnpm-workspace.yaml`)而不是别名

4. **彻底测试**: 异形软件包在行为上可能有细微的差别

<!--
来源参考：
- https://pnpm.io/aliases
- https://pnpm.io/settings#namedregistries
- https://pnpm.io/registries
-->

