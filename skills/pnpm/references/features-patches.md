---
name: pnpm-patches
description: "直接用定制修正补丁第三方包"
---

<a id="pnpm-patches"></a>

# pnpm 补丁

pnpm 的补丁功能允许您直接修改第三方软件包。 用于在上游发布或自定义软件包行为前应用软件包 。

<a id="creating-a-patch"></a>

## 创建补丁

<a id="step-1-initialize-patch"></a>

### 步骤1:初始化补丁

```bash
pnpm patch <pkg>@<version>

# Example
pnpm patch express@4.18.2
```

由此创建了一个带有软件包源的临时目录,并输出路径:

```
You can now edit the following folder: /tmp/abc123...
```

<a id="step-2-edit-files"></a>

### 步骤2: 编辑文件

导航到临时目录并更改:

```bash
cd /tmp/abc123...
# Edit files as needed
```

<a id="step-3-commit-patch"></a>

### 步骤 3: 提交补丁

```bash
pnpm patch-commit <path-from-step-1>

# Example
pnpm patch-commit /tmp/abc123...
```

`pnpm patch` 提取到 `node_modules/.pnpm_patches/<pkg>` (or `--edit-dir`/`-d <dir>`; 如果非空则失败 : `ERR_PNPM_PATCH_EDIT_DIR_EXISTS`/`ERR_PNPM_EDIT_DIR_NOT_EMPTY`). Run `pnpm install` first (`ERR_PNPM_PATCH_NO_LOCKFILE` 如果安装了多个版本, pnpm 询问要补丁哪个, 以及是否适用于所有人( 那么密钥是光包名称 )。 `patch-commit` 接受路径或软件包 name/specifier (`ERR_PNPM_AMBIGUOUS_PATCH_TARGET` 如果多个编辑 dirs 匹配,则在此之后运行安装以应用补丁。要更改软件包的依赖性,请使用 `overrides` 或钩子,不是补丁 `package.json`.

这创造了一个 `.patch` 文件输入 `patches/` 并记录在 `pnpm-workspace.yaml`:

```
patches/
└── express@4.18.2.patch
```

```yaml title="pnpm-workspace.yaml"
patchedDependencies:
  express@4.18.2: patches/express@4.18.2.patch
```

> `patchedDependencies` (像所有 pnpm 设置) 现在生活在 `pnpm-workspace.yaml`,而不是从 `package.json#pnpm` field.

<a id="patch-file-format"></a>

## 补丁文件格式

补丁使用标准的统一 diff 格式 :

```diff
diff --git a/lib/router/index.js b/lib/router/index.js
index abc123..def456 100644
--- a/lib/router/index.js
+++ b/lib/router/index.js
@@ -100,6 +100,7 @@ function createRouter() {
   // Original code
-  const timeout = 30000;
+  const timeout = 60000; // Extended timeout
   return router;
 }
```

<a id="managing-patches"></a>

## 管理补丁

<a id="list-patched-packages"></a>

### 列出补丁包

```bash
pnpm list --depth=0
# Shows (patched) marker for patched packages
```

<a id="update-a-patch"></a>

### 更新补丁

```bash
# Edit existing patch
pnpm patch express@4.18.2

# After editing
pnpm patch-commit <path>
```

<a id="remove-a-patch"></a>

### 删除补丁

```bash
pnpm patch-remove <pkg>@<version>

# Example  
pnpm patch-remove express@4.18.2
```

`patch-remove` 没有参数列表已记录的补丁和提示。 它删除补丁文件, 删除密钥, 并删除空补丁目录。 错误 : `ERR_PNPM_NO_PATCHES_TO_REMOVE`, `ERR_PNPM_PATCH_NOT_FOUND`.

或手动:
1. 删除补丁文件 `patches/`
2. 删除条目 `patchedDependencies` in `pnpm-workspace.yaml`
3. Run `pnpm install`

<a id="patch-configuration"></a>

## 补丁配置

<a id="multiple-packages--workspaces"></a>

### 多个软件包/ 工作空间

补丁从根到整个工作空间共享 `pnpm-workspace.yaml`:

```yaml title="pnpm-workspace.yaml"
patchedDependencies:
  express@4.18.2: patches/express@4.18.2.patch
  lodash@4.17.21: patches/lodash@4.17.21.patch
  '@types/node@20.10.0': patches/@types__node@20.10.0.patch
```

无版本密钥( N)`express:`)补丁每个已安装的版本。所有使用匹配版本的工作空间包都得到补丁。

<a id="patches-from-a-config-dependency"></a>

### 来自配置依赖的补丁

补丁文件可以在共享的配置依赖中生活,并通过路径被引用 :

```yaml title="pnpm-workspace.yaml"
configDependencies:
  my-patches: '1.0.0'
patchedDependencies:
  react: node_modules/.pnpm-config/my-patches/react.patch
```

### allowUnusedPatches

```yaml title="pnpm-workspace.yaml"
allowUnusedPatches: true   # don't fail when a listed patch wasn't applied
```

> `ignorePatchFailures` was **removed** 在 v11 中。一个无法应用的补丁现在总是丢出。当组合到多个补丁时,所有错误都会在结尾一起报告。

<a id="best-practices"></a>

## 最佳实践

1. **版本特性**: 补丁与精确的版本绑定。 升级依赖性时更新补丁 。

2. **文档补丁**: 添加解释补丁存在原因的注释 :
   ```bash
   # In patches/README.md
   ## express@4.18.2.patch
   Fixes timeout issue. PR pending: https://github.com/expressjs/express/pull/1234
   ```

3. **最小化补丁**:保持补丁小而专注,大补丁很难维护.

4. **上游轨道**: 上游说明 issues/PRs  因此,您可以在修复时删除补丁 。

5. **测试补丁**:确保补丁代码在您的使用中正确工作 。

<a id="troubleshooting"></a>

## 排查问题

<a id="patch-fails-to-apply"></a>

### 补丁无法应用

```
ERR_PNPM_PATCH_FAILED  Cannot apply patch
```

软件包版本已更改。 重新创建补丁 :
```bash
pnpm patch-remove express@4.18.2
pnpm patch express@4.18.2
# Reapply changes
pnpm patch-commit <path>
```

<a id="patch-not-applied"></a>

### 未应用补丁

Ensure:
1. 版本为 `patchedDependencies` 完全匹配已安装的版本
2. Run `pnpm install` 添加补丁配置后

<!--
来源参考：
- https://pnpm.io/cli/patch
- https://pnpm.io/cli/patch-commit
- https://pnpm.io/config-dependencies
-->
