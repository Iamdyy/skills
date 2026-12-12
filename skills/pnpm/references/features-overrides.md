---
name: pnpm-overrides
description: "强制特定版本的依赖性,包括过渡依赖性"
---

<a id="pnpm-overrides"></a>

# pnpm 覆盖

覆盖让您强制执行特定版本的软件包,包括过渡性依赖。对于确定安全弱点或兼容性问题很有用。

<a id="basic-syntax"></a>

## 基本语法

定义在 `pnpm-workspace.yaml`。它们只能设置在 **root** (b) 执行项目。

> The `pnpm.overrides` 输入字段 `package.json` is **不再读** (pnpm不再读取任何设置来自 `package.json#pnpm`。移动覆盖到 `pnpm-workspace.yaml`.

```yaml title="pnpm-workspace.yaml"
packages:
  - 'packages/*'

overrides:
  # Override all versions of a package
  lodash: ^4.17.21

  # Override specific version range
  "foo@^1.0.0": ^1.2.3

  # Override nested dependency (only zoo inside qar@1)
  "qar@1>zoo": "2"

  # Override to different package
  "underscore": "npm:lodash@^4.17.21"

  # Reference a catalog so the version stays in sync
  "react": "catalog:"
```

<a id="override-patterns"></a>

## 覆盖图案

<a id="override-all-instances"></a>

### 覆盖所有实例
```yaml
overrides:
  lodash: ^4.17.21
```
强制所有摇篮装置使用^4.17.21.

<a id="override-specific-parent-version"></a>

### 覆盖特定父版本
```yaml
overrides:
  "foo@^1.0.0": ^1.2.3
```
仅当请求的版本匹配 ^ 1. 0. 0 时, 才会覆盖 foo 。

<a id="override-nested-dependency"></a>

### 覆盖巢类依赖
```yaml
overrides:
  "express>cookie": ^0.6.0
  "foo@1.x>bar@^2.0.0>qux": ^1.0.0
```
只有在快递的依赖性下 才会覆盖饼干

<a id="replace-with-different-package"></a>

### 替换为不同的软件包
```yaml
overrides:
  # Replace underscore with lodash
  "underscore": "npm:lodash@^4.17.21"
  
  # Use local file
  "some-pkg": "file:./local-pkg"
  
  # Use git
  "some-pkg": "github:user/repo#commit"
```

<a id="remove-a-dependency"></a>

### 删除依赖性
```yaml
overrides:
  "unwanted-pkg": "-"
  "foo@1.0.0>bar": "-"   # great for skipping unused optionalDependencies
```
The `-` 完全删除软件包。

<a id="override-peer-dependencies"></a>

### 覆盖对等者依赖性

重叠也适用于下列情况: `peerDependencies`:

```yaml title="pnpm-workspace.yaml"
overrides:
  "react-dom>react": "18.1.0"
```

如果没有选择器,则对 `dependencies`, `devDependencies`, `optionalDependencies`, and `peerDependencies`。使用 `:peer` 仅选择目标的后缀 `peerDependencies`:

```yaml title="pnpm-workspace.yaml"
overrides:
  "react-dom>react:peer": "^18.0.0 || ^19.0.0"
  "@babel/*:peer": "*"
```

- Ranges, `workspace:`, and `catalog:` 替换对等区域。
- 非远程规格`link:`, `file:`, `npm:`) leave `peerDependencies` 不变(无类型) `"foo": "file:./foo.tgz"` replaces `foo` in `dependencies` only).
- `-` 删除对等关系及其依赖性 `peerDependenciesMeta` entry.
- 将对等点变成直接的 Dep: 添加到下面 `packageExtensions.<pkg>.dependencies` 并覆盖 `"<pkg>>dep:peer": "-"`.

<a id="dependency-type-selectors-and-wildcards"></a>

### 依赖类型选择器和通配符

Append `:prod` (only `dependencies`), `:optional`, or `:peer` 目标以限制组。父和目标选择者都支持 `*` 软件包名称:

```yaml title="pnpm-workspace.yaml"
overrides:
  "foo:prod": "^2.0.0"
  "@esbuild/*:optional": "-"   # also removes duplicate declaration from dependencies
```

<a id="convergence-overrides"></a>

### 聚合覆盖

空区域选择器 `"pkg@"` 只有当被绑定的版本满足了边缘所声明的范围时,才会重写边缘,因此兼容的消费者在不强迫一个不兼容的消费者的情况下会汇合:

```yaml title="pnpm-workspace.yaml"
overrides:
  "form-data@": 4.0.6   # ^4.0.5 edges -> 4.0.6; ^3.0.0 edges untouched
```

数值必须是准确的版本(或 `catalog:` 条目解析到一个),否则 `ERR_PNPM_INVALID_CONVERGENCE_OVERRIDE`。只有纯质的边缘参与。无法与父选择器合并(`"parent>pkg@"` 拒绝 。 常规覆盖对同一边胜出 。 pnpm 会在覆盖停止时发出警告 。

<a id="common-use-cases"></a>

## 常见使用案例

<a id="security-fix"></a>

### 安全设备

强制补丁版本的易碎软件包 :

```yaml
overrides:
  # Fix CVE in transitive dependency
  "minimist": "^1.2.6"
  "json5": "^2.2.3"
```

<a id="deduplicate-dependencies"></a>

### 重复的依赖关系

安装多个版本时强制单个版本 :

```yaml
overrides:
  "react": "^18.2.0"
  "react-dom": "^18.2.0"
```

<a id="fix-peer-dependency-issues"></a>

### 解决同伴依赖性问题

```yaml
overrides:
  "@types/react": "^18.2.0"
```

<a id="replace-deprecated-package"></a>

### 替换已折旧的套件

```yaml
overrides:
  "request": "npm:@cypress/request@^3.0.0"
```

<a id="hooks-alternative"></a>

## 钩子替代品

对于更复杂的情景,使用 `.pnpmfile.mjs`:

```js title=".pnpmfile.mjs"
function readPackage(pkg, context) {
  // Override dependency version
  if (pkg.dependencies?.lodash) {
    pkg.dependencies.lodash = '^4.17.21'
  }

  // Add missing peer dependency
  if (pkg.name === 'some-package') {
    pkg.peerDependencies = {
      ...pkg.peerDependencies,
      react: '*'
    }
  }

  return pkg
}

export const hooks = {
  readPackage
}
```

或以表示方式延长(或延长) `packageExtensions` (无) JS 所需资源:

```yaml title="pnpm-workspace.yaml"
packageExtensions:
  react-redux:
    peerDependencies:
      react-dom: '*'
```

<a id="overrides-vs-catalogs"></a>

## 覆盖对目录

| Feature | Overrides | Catalogs |
|---------|-----------|----------|
| Affects | 所有依赖关系(包括过渡性) | 仅直接依赖关系 |
| 用法 | Automatic | Explicit `catalog:` 参考 |
| 用途 | 强制版本,固定问题 | 版本管理 |
| Granularity | 可以针对特定父母 | 仅全包 |

<a id="debugging"></a>

## 调试

检查哪个版本已解决 :

```bash
# See resolved versions
pnpm why lodash

# List all versions
pnpm list lodash --depth=Infinity
```

<!--
来源参考：
- https://pnpm.io/settings#overrides
- https://pnpm.io/settings#packageextensions
- https://pnpm.io/pnpmfile
-->
