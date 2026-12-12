---
name: pnpm-multi-ecosystem
description: "在一个 pnpm 安装中安装 Python( pypi:) 和 Cargo( crate:) 依赖性与 npm 包"
---

<a id="multi-ecosystem-python--cargo-v1240-experimental"></a>

# 多生态系统:Python & Cargo(v12. 4.0+,实验性)

pnpm v12 可以解析并安装 Python 和 Rust/Cargo 相同的依赖关系 `pnpm install` 作为 npm 软件包。两个图都共享 pnpm 的连接预算、 文物验证和内容可处理的存储; 每个库都保留自己的锁文件和要求的语义。 设置和盘上布局仍然会改变 。

## Python

启用于 `pnpm-workspace.yaml`:

```yaml title="pnpm-workspace.yaml"
python:
  enabled: true
```

读取 `pyproject.toml`, writes `pylock.toml`,并建立一个 `.venv` 每个项目(链接到 `python-envs` 在商店里; 在解剖上互换。 它从不触及手工制作 `.venv`.

```sh
pnpm add pypi:httpx            # -> httpx==<latest> in pyproject.toml
pnpm add pypi:httpx@0.28.1     # exact pin
pnpm add pypi:'httpx>=0.28'    # PEP 508 spec kept as written
pnpm add -D pypi:pytest
```

- `pnpm outdated`/`pnpm update` 也覆盖 Python 解析器( 选择器) `pypi:<name>`;要求保持其运营商和更新的精确性。
- 分辨率读取索引中的每个发布元数据 PEP 658个元数据文件, 只能选择一次下载轮子。 索引必须支持简单 JSON API (HTML- 仅是不支持的。
- `pnpm run`/`pnpm exec` put `.venv/bin` (`.venv/Scripts` 在窗口上) 打开 PATH,所以脚本叫 `pytest`/`ruff` 没有激活。
- `--lockfile-only`, `--frozen-lockfile`, `--offline` apply.
- **Local/workspace deps:** 声明为 `[tool.uv.sources]` (`{ workspace = true }` or `{ path, editable }`; 与 `[build-system]` 已安装可编辑。
- **构建后端需要批准** under `allowBuilds` 带软件包 URL 键 : `'pkg:pypi/hatchling': true`.
- **Indexes** (v12.5.0+):通过 `registries` with `ecosystem: pypi` 和路由软件包名称 `packages` patterns; `python.indexUrl` 证书进入 `.npmrc`,与来源相匹配。
- **多引擎锁定 :** `supportedArchitectures` + `python.versions: ['3.12','3.13']` 每个平台的锁轮x解码器。
- **Interpreter:** 自动选择以满足每个 `requires-python` (prefers `.python-version`); 下载一个不匹配的蟒蛇建设-独立构建(`runtimeOnFail` 控件)。设置 `python.executable` 强迫一个。
- 密钥设置 : `python.enabled`, `python.executable`, `python.extras`, `python.groups` (default `['dev']`), `python.versions`, `python.overrides`, `python.constraints`中。每个项目覆盖 `[tool.pnpm.python]`. `shared-environment = true` under `[tool.uv.workspace]` 共享一号 `.venv` 跨工作空间的成员。

## Cargo

启用于 `pnpm-workspace.yaml`:

```yaml title="pnpm-workspace.yaml"
cargo:
  enabled: true
```

```sh
pnpm add crate:serde
pnpm add crate:serde@^1.0.200
pnpm add --save-build crate:cc   # as a Cargo build dependency
```

`pnpm add crate:`/`rust@` 失败 `--recursive`/`--filter`;在项目中运行它们. `pnpm outdated`/`update` 也覆盖箱子(`crate:<name>` selectors).

- pnpm 读取工作空间 `Cargo.toml`,写一个决定主义 `Cargo.lock`,逐一核实 `.crate` 对照其验收单,将货物[指令源]连接到仓库内。 `.pnpm/crates/crates-io`。它将源替换写到 `.pnpm/crates/config.toml` 并添加可选内容 `[[include]]` 将它交给 `.cargo/config.toml` between `# >>> pnpm-managed cargo sources >>>` 标记( 外部内容未受影响; 将您自己的内容写为 `[[include]]` 表格; 1.95+货物读取。 `.pnpm`,货物跳过内装物并正常取回。已卸货的箱子不需重新核实即可连接起来; `pnpm install --force` 又打包起来.
- `cargo build` 然后编译 **offline** 与销售商来源相对应; pnpm 不编译任何内容。
- 只记录在 `Cargo.lock`, never `pnpm-lock.yaml`. `--lockfile-only`/`--frozen-lockfile`/`--offline` apply.
- **Registry:** 宣告一个稀疏的指数通过 `registries` with `ecosystem: cargo` (默认框.io);每个工作空间只有一个索引. `cargo.indexUrl` 自动重用 URL- 扫描证书外加 `CARGO_REGISTRY_TOKEN`/`$CARGO_HOME/credentials.toml`.
- 密码和 `[patch]`/`[replace]` 对离线构建(在 `.pnpm/crates/git`。这类工作空间通过 `cargo` 键,并需要默认的条框.io索引;否则将执行 `Cargo.lock` 仅由货运生成。 `unstable.bindeps` and `resolver.incompatible-rust-versions` 读取出单。 `.cargo/config.toml`.
- 依赖自己 `registry = "..."` 拒绝(每个工作空间一个索引)。 `unstable.build-std`,工具链需要 `rust-src` component.
- 跨度重用货物构造状态 runs/worktrees 与 `pnpm pipeline` and `tasks.<name>.cargoTargetDir`.

<a id="rust-toolchain-v12110"></a>

## Rust工具链(v12.11.0+)

`pnpm install` 安装由最近者命名的工具链 `rust-toolchain.toml` (or `rust-toolchain`),读起来像锈光。pnpm验证它与Rust的签名密钥,每台机器存储一次,并将其链接到 `.pnpm/rust`; `pnpm run`/`exec` Pnpm自己的货机就用它了

```toml title="rust-toolchain.toml"
[toolchain]
channel = "1.95.0"          # version, stable, beta, nightly, nightly-YYYY-MM-DD
components = ["rust-src"]
targets = ["wasm32-unknown-unknown"]
```

- `pnpm add rust@1.95` 编写文件; `pnpm add -g rust@stable` 在全球安装; `pnpm shim add rust` - 由代表组成; `pnx --package=rust@<channel> cargo ...` 运行一个发布。
- 移动频道( E)`stable`)每天检查; 离线使用最新的缓存。 文件使用 `path`, no `channel`,链接的工具链,或异国情调的图谱被留待生锈.
- `runtimeOnFail: error|warn|ignore` 关掉它; `tools.rust.mirror` 设置一面镜子。

<a id="pnpr-acceleration"></a>

## pnpr 加速

With `pnprServer` 设定,服务器将解析 Python/Cargo 图表如此pnpm不需要下载 wheels/index 用于发现要求的文件; 当服务器不回答该生态系统时, 它会回到本地分辨率 。

<!--
来源参考：
- https://pnpm.io/python
- https://pnpm.io/cargo
- https://pnpm.io/registries
- https://pnpm.io/cli/add
- https://pnpm.io/cli/pnx
-->
