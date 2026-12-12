---
name: pnpm-catalogs
description: "工作空间的集中依赖性版本管理"
---

<a id="pnpm-catalogs"></a>

# pnpm 目录

Catalogs 为整个工作区管理依赖性版本提供了集中的方法。定义版本一次,随处使用。

<a id="basic-usage"></a>

## 基本用途

定义目录 `pnpm-workspace.yaml`:

```yaml
packages:
  - 'packages/*'

catalog:
  react: ^18.2.0
  react-dom: ^18.2.0
  typescript: ~5.3.0
  vite: ^5.0.0
```

参考文献 `package.json` with `catalog:`:

```json
{
  "dependencies": {
    "react": "catalog:",
    "react-dom": "catalog:"
  },
  "devDependencies": {
    "typescript": "catalog:",
    "vite": "catalog:"
  }
}
```

`catalog:` 缩写为 `catalog:default`. The `catalog:` 协议在 `package.json` `dependencies`, `devDependencies`, `peerDependencies`, and `optionalDependencies`中,加进 `overrides` inside `pnpm-workspace.yaml`。它也致力于: CLI: `pnpm add react@catalog:` and `pnx shx@catalog:`.

默认目录也可以写入为 `catalogs.default`; 定义两者 `catalog` and `catalogs.default` 失败( “ 默认” 目录已被多次定义 ) 。

<a id="named-catalogs"></a>

## 命名目录

为不同的情景创建多个目录 :

```yaml
packages:
  - 'packages/*'

# Default catalog
catalog:
  lodash: ^4.17.21

# Named catalogs
catalogs:
  react17:
    react: ^17.0.2
    react-dom: ^17.0.2
  
  react18:
    react: ^18.2.0
    react-dom: ^18.2.0
  
  testing:
    vitest: ^1.0.0
    "@testing-library/react": ^14.0.0
```

名为目录的参考文献 :

```json
{
  "dependencies": {
    "react": "catalog:react18",
    "react-dom": "catalog:react18"
  },
  "devDependencies": {
    "vitest": "catalog:testing"
  }
}
```

<a id="adding-to-a-catalog-from-the-cli"></a>

## 添加到目录中 CLI

`pnpm add --save-catalog <dep>` 将区域写入默认目录和 `catalog:` to `package.json`; `--save-catalog-name <name>` 选择一个命名目录 。 `catalogMode` 控制是否为 `pnpm add` 这样做没有旗帜。

Errors: `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC` (没有输入 Dep ), `ERR_PNPM_CATALOG_ENTRY_INVALID_RECURSIVE_DEFINITION` (条目本身即为 `catalog:` reference).

<a id="workspace-file-and-link-entries"></a>

## 工作空间:, 文件: 和链接: 条目

目录条目可能包含 `workspace:` 范围(v12.2.0),因此,工作空间依赖链接的版本也定义过一次。它扩展到范围,并链接项目;在发布时,将替换两个协议。

```yaml title="pnpm-workspace.yaml"
catalog:
  '@example/utils': workspace:^
  my-lib: link:./packages/my-lib     # v12.6.0; path measured from pnpm-workspace.yaml
  my-tarball: file:./tarballs/foo.tgz
```

<a id="keeping-overrides-in-sync-with-a-catalog"></a>

## 保持与目录同步的覆盖

引用目录来自 `overrides` 因此,该版本完全生活在一个地方:

```yaml title="pnpm-workspace.yaml"
catalog:
  foo: ^1.0.0

overrides:
  foo: 'catalog:'          # or catalog:<name>
```

<a id="settings"></a>

## 设置

```yaml title="pnpm-workspace.yaml"
# How `pnpm add` interacts with the default catalog (v10.12+)
catalogMode: manual        # manual (default) | prefer | strict
# strict: only catalog versions allowed; prefer: fall back if no match
catalogPrune: true         # remove unused catalog entries on install (v11.22+; was cleanupUnusedCatalogs)
```

<a id="benefits"></a>

## 优点

1. **单一的真相来源**: 在一个地方更新版本
2. **Consistency**: 所有软件包都使用相同的版本
3. **简单升级**: 修改版本一次, 影响整个工作空间
4. **合并冲突减少**: package.json  文件在升级时不受影响

<a id="catalog-vs-overrides"></a>

## 目录对覆写

| Feature | Catalogs | Overrides |
|---------|----------|-----------|
| 用途 | 定义直接依赖关系的版本 | 任何依赖的强制版本 |
| Scope | 仅直接依赖关系 | 所有依赖关系(包括过渡性) |
| 用法 | `"pkg": "catalog:"` | 自动应用 |
| 选入 | 明确数 package.json | 从全球到工作空间 |

<a id="publishing-with-catalogs"></a>

## 以目录形式出版

出版时, `catalog:` 参考文献改为实际版本:

```json
// Before publish (source)
{
  "dependencies": {
    "react": "catalog:"
  }
}

// After publish (published package)
{
  "dependencies": {
    "react": "^18.2.0"
  }
}
```

<a id="migration-from-overrides"></a>

## 从 " 压倒性 " 移徙

如果你是用超文本处理版本的一致性:

```yaml
# Before (using overrides)
overrides:
  react: ^18.2.0
  react-dom: ^18.2.0
```

迁移到目录中进行较清洁的依赖性管理:

```yaml
# After (using catalogs)
catalog:
  react: ^18.2.0
  react-dom: ^18.2.0
```

然后更新 package.json  要使用的文件 `catalog:`。要自动迁移一个已有的工作空间:

```bash
pnpx codemod pnpm/catalog
```

<a id="best-practices"></a>

## 最佳实践

1. **使用默认目录** 共同分享的依赖关系
2. **使用命名目录** 用于版本变体(例如不同的反应版本)
3. **保持目录最小值** - 只包括共享依赖关系
4. **与工作空间协议结合** 内部软件包

```yaml
catalog:
  # External shared dependencies
  lodash: ^4.17.21
  zod: ^3.22.0

# Internal packages use workspace: protocol instead
# "dependencies": { "@myorg/utils": "workspace:^" }
```

<!-- 
来源参考：
- https://pnpm.io/catalogs
-->
