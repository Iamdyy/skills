---
name: pnpm-config-dependencies
description: "通过配置依赖关系共享和集中 pnpm 钩子、 设置、 补丁、 目录、 并覆盖重置器"
---

<a id="pnpm-config-dependencies"></a>

# 配置属性

配置依赖是 npm 包, pnpm 安装 **before** 所有正常的依赖关系, 这样它们可以提供钩子、 设置、 补丁、 目录, 以及在许多寄存器上重复使用的覆盖 。 它们允许您保存一个共享的“ pnpm 配置” 包, 并随处消耗 。

<a id="declaring-config-dependencies"></a>

## 声明配置依赖性

他们住在这里 `pnpm-workspace.yaml`;其完整性记录在内部的专用启动文档中 `pnpm-lock.yaml`。它们安装到 `node_modules/.pnpm-config/<name>`.

```yaml title="pnpm-workspace.yaml"
configDependencies:
  my-configs: "^1.0.0"
```

添加一个与 `--config` flag:

```bash
pnpm add --config my-configs
pnpm add --config @myorg/pnpm-plugin-my-catalogs
```

自v12.12起,所保存的范围如下 `pnpm add` rules (`savePrefix`, `--save-exact`); ; dict-tag 保存为已解决版本上的区域。从中删除一个 `configDependencies` 运行 `pnpm install` (without `--frozen-lockfile`).

<a id="updating"></a>

## 更新

Since v12.12, `pnpm update` 更新像普通一样的配置依赖性 : `pnpm update` (最新范围,重写范围为: `pnpm-workspace.yaml`), `--latest`,或通过 name/pattern (`pnpm update my-configs`。Dist-tag 声明持续跟踪标记(只跟踪锁定文件动作)。跳过 `--interactive`, `--patches`, `--no-save`, `--filter`, 解析组旗( D)`--prod`和被钉住的时候, `version+integrity`.

<a id="registry-and-security"></a>

## 书记官处和安全

必须来自npm 注册,并在安装前经过校验(离线安装 new/changed 需要缓存元数据)。 `minimumReleaseAge` 适用,除非 `version+integrity`;它们安装在之前 `updateConfig` 运行,所以 `minimumReleaseAgeExclude` 从v12.15起, `bootConfig` 设置安装它们的独立策略。配置依赖还可以在不附带 pnpm 文件的情况下声明提供设置(见配置包含在 `core-config`).

<a id="constraints"></a>

## 约束条件

- **无经常 `dependencies`.** 他们可以宣布: `optionalDependencies`但只有一层深处
- **没有生命周期脚本** (`preinstall`, `postinstall`, …).
- `optionalDependencies` (用于特定平台的二进制, esbuilt- style) 必须使用 **exact** 版本—— ranges/tags 失败 `ERR_PNPM_CONFIG_DEP_OPTIONAL_NOT_EXACT`,保持安装可复制。

<a id="auto-loaded-plugins"></a>

## 自动加载的插件

命名的配置依赖 `pnpm-plugin-*`, `@*/pnpm-plugin-*`, or `@pnpm/plugin-*` 拥有其 `pnpmfile.mjs` (or `.cjs`从软件包根自动装入。

<a id="use-cases"></a>

## 使用大小写

<a id="import-hook-logic-from-a-shared-package"></a>

### 从共享软件包导入钩子逻辑

因为配置在 pnpm 文件负载前安装的解码器,你可以从中导入:

```js title=".pnpmfile.mjs"
import { readPackage } from './node_modules/.pnpm-config/my-hooks/index.mjs'

export const hooks = { readPackage }
```

<a id="share-settings--catalogs-via-updateconfig"></a>

### 通过共享设置目录( C) updateConfig

一个插件可以注入 settings/catalog 条目通过 `updateConfig` hook:

```js title="@myorg/pnpm-plugin-my-catalogs/pnpmfile.mjs"
export const hooks = {
  updateConfig(config) {
    config.catalogs.default ??= {}
    config.catalogs.default['is-odd'] = '1.0.0'
    return config
  }
}
```

将其作为配置依赖安装后，使用方即可引用版本目录：

```bash
pnpm add is-odd@catalog:   # installs is-odd@1.0.0, writes "is-odd": "catalog:"
```

<a id="share-patch-files"></a>

### 共享补丁文件

存储在配置依赖中的引用补丁 :

```yaml title="pnpm-workspace.yaml"
configDependencies:
  my-patches: "1.0.0"
patchedDependencies:
  react: "node_modules/.pnpm-config/my-patches/react.patch"
```

<a id="key-points"></a>

## 要点

- 将钩子,设置,目录,覆盖,以及补丁集中在一个包中,消耗在Repos之间.
- 通过 `configDependencies` in `pnpm-workspace.yaml`;在常规解析器之前安装。
- 没有固定的依赖性和生命周期脚本; `optionalDependencies` 需要准确的版本。
- `pnpm-plugin-*` / `@pnpm/plugin-*` 软件包自动装入他们的 pnpm 文件。
- 与对等 `updateConfig` 要推的钩子 settings/catalogs 进入消耗项目。

<!--
来源参考：
- https://pnpm.io/config-dependencies
- https://pnpm.io/pnpmfile#hooksupdateconfigconfig-config--promiseconfig
-->
