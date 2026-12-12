---
name: pnpm-configuration
description: "配置 pnpm 通过 pnpm-workspace.yaml (设定),全球 config.yaml,和 .npmrc(只有自动)"
---

<a id="pnpm-configuration"></a>

# pnpm 配置

pnpm 设置被拆分为 **two** 类别。知道每个类别在哪里是当前 pnpm 中最重要的一个配置概念 :

| Category | 存储于 | Format |
|----------|-----------|--------|
| **All pnpm/install 设置** (`nodeLinker`, `hoistPattern`, `autoInstallPeers`, `overrides`, `catalog`, …) | `pnpm-workspace.yaml` (项目)和 `config.yaml` （全局） | YAML, **camelCase** 密钥 |
| **认证、登记证书、 TLS代理服务器, `local-address`** (`_authToken`, `cert`, `key`, …) | `.npmrc` (项目,标注)和全球 `auth.ini` | INI |

> **重要变化:** pnpm 不再读取设置 `pnpm` 领域 `package.json` (在一处被警告者忽视的地方), `.npmrc` 现在使用 **only** (单位:千美元) authentication/registry 证书。其他所有东西都属于 `pnpm-workspace.yaml`键入 YAML 已经 **camelCase** (e.g. `nodeLinker`),而不是旧时使用的kebab- case `.npmrc` files.

> 上游设置参考文献现在按地区分为几页—— `settings/build`, `settings/cli`, `settings/dependency-resolution`, `settings/network`, `settings/node-modules`, `settings/store`, `settings/peer-dependencies`, `settings/versioning`, `settings/other` - 但他们都是一样的 camelCase 键在 `pnpm-workspace.yaml`.

<a id="pnpm-workspaceyaml-primary-config"></a>

## pnpm-workspace.yaml (原始内容)

位于该地点 workspace/project root. 即使是一个单包项目也使用此文件进行 pnpm 设置 。

```yaml title="pnpm-workspace.yaml"
# Workspace packages (omit for a single-package repo)
packages:
  - 'packages/*'
  - 'apps/*'
  - '!**/test/**'

# Common install settings (camelCase)
nodeLinker: isolated          # isolated (default) | hoisted | pnp
autoInstallPeers: true
strictPeerDependencies: false
savePrefix: '^'
saveExact: false
hoistPattern:
  - '*eslint*'
  - '*babel*'
publicHoistPattern: []
shamefullyHoist: false
dedupeDirectDeps: false
resolutionMode: highest       # highest | time-based | lowest-direct

# Centralized version management
catalog:
  react: ^18.2.0

# Force dependency versions (root only)
overrides:
  lodash: ^4.17.21
  'foo@^1.0.0>bar': ^2.0.0

# Extend/patch broken package manifests
packageExtensions:
  react-redux:
    peerDependencies:
      react-dom: '*'

# Peer dependency rules
peerDependencyRules:
  ignoreMissing:
    - '@babel/*'
  allowedVersions:
    react: '17 || 18'
```

<a id="global-configuration-configyaml"></a>

## 全局配置( U)config.yaml)

用户级非自动设置生活在一个全局 YAML `config.yaml`:

- `$XDG_CONFIG_HOME/pnpm/config.yaml` (如果设置)
- Linux: `~/.config/pnpm/config.yaml`
- macOS: `~/Library/Preferences/pnpm/config.yaml`
- Windows: `%LOCALAPPDATA%\pnpm\config\config.yaml`

Auth INI 设置进入 `auth.ini` 在同一目录中(由 `pnpm login`/`pnpm config set` 自动键).

仅用于项目设置( 结构: `node_modules`/workspace: `nodeLinker`, `hoistPattern`, `publicHoistPattern`, `shamefullyHoist`, `linkWorkspacePackages`, ) 必须是在 `pnpm-workspace.yaml`; 在全球 `config.yaml` 他们将受警告而遭忽视, `pnpm config set --global` 失败 `ERR_PNPM_CONFIG_SET_UNSUPPORTED_YAML_CONFIG_KEY`. 机器级别设置(`storeDir`, `cacheDir`, `packageImportMethod`, `minimumReleaseAge`, network) 可能是全球性的。通过配置依赖在重置重置时共享项目独占设置。反之,机器状态设置(`bin`, `configDir`, `dir`, `globalBinDir`, `globalDir`, `macosBackup`, `npmrcAuthFile`, `pnpmHomeDir`, `scope`, `stateDir`, `userconfig`, `workspaceDir`, `ci`, `symlinkedLockfileTargetDirs`, `tools`,)在项目中被忽略. `pnpm-workspace.yaml` (`pnpm config set --location=project` 失败 `ERR_PNPM_CONFIG_SET_NOT_A_PROJECT_SETTING`). `cacheDir`/`storeDir` 没事了。

<a id="splitting-settings-across-files-config-includes-v1215"></a>

## 将设置分割到文件( 配置包括, v12.15+)

词根 `pnpm-workspace.yaml` 可以将设置下放到其它区域 YAML 文档和配置依赖通过 `include`,因此被保护的文件(CODEOWNERS,只读挂载,代理沙盒)在常规设置(目录)在可自由编辑文件中存在时,持有安全设置.

```yaml title="pnpm-workspace.yaml"
configDependencies:
  '@acme/pnpm-policy': 3.1.0
pnpmfile: []                        # no pnpmfile: stop auto-picking up a new .pnpmfile.mjs
include:
  ./config/security.yaml: '*'       # any setting no other source owns
  ./config/catalog.yaml: [catalog]  # list = permits AND reserves these settings
  ./patches/patches.yaml: [patchedDependencies]
  '@acme/pnpm-policy': [minimumReleaseAge, trustPolicy]   # config dep: list required
```

- 资料来源:当地。 `./` or `../` `.yaml/.yml` 文件( 必须存在; 否) globs/absolute/URLs)或名称在 `configDependencies`。只有根文件可以定义 `include`; `include` 无法授权 。 错误的来源 : `ERR_PNPM_INVALID_WORKSPACE_INCLUDE`.
- 每组索赔有一个所有人:重复索赔失败 `ERR_PNPM_DUPLICATE_SETTING`; 定义文件中未授权的设置失败 `ERR_PNPM_SETTING_NOT_DELEGATED`. 授权设置其所有者省略的,只是项目未设置。
- Catalogs: `catalog`/`catalogs.default`, `catalogs.<name>`, or `catalogs` (全部)一个目录的条目从不拆分.
- 包含文件内的相对路径( N)`patchedDependencies`, `patchesDir`, `packages`, `file:`/`link:` 条目,(...)是相对于该文件的。
- Writes (`pnpm add` 与目录, `approve-builds`, `patch-commit`, `audit --fix`, `config set --location project`) 转到自有文件; 未拥有的设置转到 `pnpm-workspace.yaml`; 配置- dep 属性设置失败( S)`ERR_PNPM_SETTING_OWNED_BY_CONFIG_DEPENDENCY`).
- 配置依赖性供应设置 `"pnpm": { "config": "./config.yaml" }` 编号 `package.json` (文件必须留在包内,否则 `ERR_PNPM_INVALID_CONFIG_DEPENDENCY_ENTRY`。无法解析解析: `configDependencies`, `pnpmfile`, `globalPnpmfile`, `bootConfig`, `packages`, `scriptShell`,路径设置(`patchedDependencies`, `storeDir`, `lockfileDir`).
- `bootConfig` 设置安装配置依赖性/ pnpm 版本时( 在设置负载之前) 所使用的策略 : 接受 `minimumReleaseAge`, `minimumReleaseAgeExclude`, `minimumReleaseAgeStrict`, `minimumReleaseAgeIgnoreMissingTime`, `trustPolicy`, `trustPolicyExclude`, `trustPolicyIgnoreAfter`。未设置返回到正则值。
- An `updateConfig` 钩子在合并后运行,仍然可以改变任何东西.

<a id="per-project-settings-in-a-workspace-packageconfigs"></a>

## 工作区内各项目的设置（packageConfigs）

没有每个子项目 `.npmrc` 文件。通过 `packageConfigs` 输入根 `pnpm-workspace.yaml`:

```yaml title="pnpm-workspace.yaml"
packageConfigs:
  # Map form: keyed by package name
  project-1:
    saveExact: true
  project-2:
    savePrefix: '~'
  # Array form: pattern-matched rules
  # - match: ['project-1', 'project-2']
  #   modulesDir: node_modules
  #   saveExact: true
```

<a id="npmrc--authentication-only"></a>

## .npmrc - 仅认证

在重播中保留认证符( 指定项目) Name `.npmrc`). Auth INI  文件,优先级最高(覆盖项目委托的文件,以 `npmrcAuthFile`):

1. `<workspace root>/.npmrc` (项目, ⁇ )
2. `<pnpm config>/auth.ini` (书写人: `pnpm login` 从v12.16起,以及 `pnpm config set` auth 密钥)
3. `~/.npmrc` （为兼容 npm 而采用的回退方案）

```ini title=".npmrc"
//registry.npmjs.org/:_authToken=${NPM_TOKEN}
@myorg:registry=https://npm.myorg.com/
//npm.myorg.com/:_authToken=${MYORG_TOKEN}
```

<a id="structured-_auth-v1110-for-ci"></a>

### Structured `_auth` (v11.10+,用于 CI)

一个替代许多 `//host/:_authToken=…` 线条,按登记簿键 URL. Honored **only** 从全球范围 `config.yaml` 页:1 `pnpm_config__auth` (or `PNPM_CONFIG__AUTH`(原始内容存档于2019-06-31) (英语). Env var. **ignored** 在一个项目中 `.npmrc`/`pnpm-workspace.yaml`. `authToken` 是唯一可以使用的字段 `${NAME}`。每个条目还路径软件包: `"@"` 设置默认的注册, `"@org"` 范围; 优先级为 CLI 旗帜,然后 `pnpm_config__auth` (overrides `registry`/`registries`),然后是全球性的。 `config.yaml` (仅在无的情况下) `registry`/`registries` chooses). `pnpm login` 此处写于v12.1-12.15;自v12.16起,它省给 `auth.ini`.

```yaml title="config.yaml (global only)"
_auth:
  https://registry.npmjs.org:
    "@":         { authToken: npm-token }   # @ = registry-wide/default
    "@org":      { authToken: org-token }   # scope-bound on the same host
```

```sh
export pnpm_config__auth='{"https://registry.npmjs.org":{"@":{"authToken":"npm-token"}}}'
```

配置登记册本身(非机密) `pnpm-workspace.yaml`:

```yaml title="pnpm-workspace.yaml"
registries:
  default: https://registry.npmjs.org/
  '@my-org': https://private.example.com/
# Newer shape: keyed by URL, with scopes and a bare-specifier prefix (`pnpm add work:@corp/lib`)
# registries:
#   https://npm.work.example.com/:
#     scopes: ['@corp']
#     prefix: work
```

(`namedRegistries` 已贬值,以有利于 `prefix` in `registries`.)

镜形符号 : `//npm.pkg.github.com/:_authToken` 外加范围键; `tokenHelper=/abs/path` (用户级的认证文件, 绝对路径, 无参数) 为过期的证书打印新符号 。

> 安全性: 已禁用 env 可变扩展 registry/proxy URLs, `//` 和全权证书(续)`_authToken`, `_auth`, `_password`, `username`, `tokenHelper`, `cert`, `key`) 中标 **project** `.npmrc` (以警告忽略此类设置). put `${NPM_TOKEN}` 线条中 `auth.ini`/`~/.npmrc`, use `_auth`,或通过 env var `pnpm_config_//registry.npmjs.org/:_authToken=...` via `env` (贝壳不能) `export` 名称。信任的最后手段 CI: `PNPM_CONFIG_NPMRC_AUTH_FILE=.npmrc`同样,Vars没有扩大。 `registry`/`registries`/`userAgent` 数值在 `pnpm-workspace.yaml`.

<a id="the-pnpm-config-command"></a>

## The `pnpm config` 命令

```bash
# Writes to global config.yaml / rc by default
pnpm config set nodeVersion 22.0.0
pnpm config set --location=project nodeVersion 22.0.0   # writes pnpm-workspace.yaml

# JSON values create arrays/objects
pnpm config set --location=project --json allowBuilds '{"react": true}'

# get prints strings/numbers/booleans as plain text, objects/arrays as JSON (`--json` forces JSON); list prints JSON
pnpm config get nodeLinker
pnpm config get 'allowBuilds.react'
pnpm config list
```

<a id="environment-variables"></a>

## 环境变量

Use `pnpm_config_*` (or `PNPM_CONFIG_*`). pnpm **不再读 `npm_config_*`**, except `NPM_CONFIG_WORKSPACE_DIR`, `npm_config_userconfig`,以及 URL- 范围很广的证书(`npm_config_//host/:_authToken`在配置文件中, `${NAME}`, `${NAME-fallback}`, `${NAME:-fallback}` expand; `${NAME?}` 向空无声(v12.7+)扩展.

```bash
pnpm_config_save_exact=true pnpm add foo
```

<a id="notable-settings-that-changed-names"></a>

## 更改名称的显著设置

| 旧( 已删除) | Replacement | 备注 |
|---------------|-------------|-------|
| `onlyBuiltDependencies`, `neverBuiltDependencies`, `ignoredBuiltDependencies`, `onlyBuiltDependenciesFile` | `allowBuilds: { name: true\|false }` | 单一地图控制构建标记批准。请参见供应链安全。 |
| `managePackageManagerVersions`, `packageManagerStrict`, `packageManagerStrictVersion`, `COREPACK_ENABLE_STRICT` | `pmOnFail: download\|ignore\|warn\|error` | 当运行 pnpm 版本时的行为 QQ 宣布了 。 |
| `useNodeVersion` | `devEngines.runtime` （在 `package.json`) | 跑步时间。 |
| `auditConfig.ignoreCves` | `auditConfig.ignoreGhsas` | 使用 GHSA ID。 |
| `allowNonAppliedPatches` | `allowUnusedPatches` | `ignorePatchFailures` 已删除( 现在总是弹出) 。 |
| `package.json#pnpm` 字段 | `pnpm-workspace.yaml` | 终不读诵. |

<a id="package-manager--runtime-pinning-packagejson"></a>

## 软件包管理器 / 运行时针( R)package.json)

```json
{
  "packageManager": "pnpm@10.0.0",
  "devEngines": {
    "packageManager": { "name": "pnpm", "version": ">=11.0.0 <12.0.0", "onFail": "download" },
    "runtime": { "name": "node", "version": "22.x", "onFail": "download" }
  }
}
```

`devEngines.packageManager` 支持范围(已解析的版本存储在锁文件中); `packageManager` 需要精确的版本。声明 `packageManager` 与另一名经理(`npm`, `yarn`, `bun`)是允许的。如果没有锁定文件夹针, pnpm 将记录运行中的版本,如果它满足范围,并且年龄大于 `minimumReleaseAge`,其他最新旧版本。 `onFail` 不编辑列表通过 `pmOnFail` / `runtimeOnFail` settings.

<a id="key-points"></a>

## 要点

- 所有 pnpm 设置进入 `pnpm-workspace.yaml` (camelCase)或全局性 `config.yaml`; `.npmrc` 是,这是 auth/registry 仅此而已。
- `package.json#pnpm` and `npm_config_*` env vars 不再读。
- Use `packageConfigs` 用于工作空间内每个包装的设置。
- Build-script批准为现在的一个 `allowBuilds` 映射; 软件包管理严格度 `pmOnFail` setting.
- `pnpm config get`/`list` 产出 JSON,以及 `--location=project` 写到 `pnpm-workspace.yaml`.

<!--
来源参考：
- https://pnpm.io/settings
- https://pnpm.io/configuring
- https://pnpm.io/npmrc
- https://pnpm.io/pnpm-workspace_yaml
- https://pnpm.io/package_json
- https://pnpm.io/cli/config
- https://pnpm.io/config-includes
-->
