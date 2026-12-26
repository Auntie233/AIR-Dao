# AIR Dao 1.2.0 安装

Linux 请把 air-dao 和 air-host 放在同一可信目录。安装器用符号链接指向版本目录。air-host 本身就是可信入口，勿直接交给非可信脚本。内置帮助中的 `air` 请换成本版安装器打印的 `air-dao` 或 `air-dao.exe` 绝对路径。用 `--guide native jsonl` 获取任务示例。只有可信脚本可使用 `--allow-io --ir FILE`，它会开放文件、网络和进程操作。

## 一键安装正式版

1.2.0 默认全面启用精简回显与速查帮助（`--mcp`、`--session`、`-e`、`--ir` 与 `--help` 均无需再加 `--simp`）。需要完整 JSON 元数据、完整帮助或 MCP `structuredContent` 时，加上 `--full` 即可（`--simp` 保留兼容）。新版使用独立目录，已有命令和 MCP 配置不会自动切换。

```sh
curl -fsSL https://air.auntie.top/install.sh | sh
```

无需 GitHub 账号、gh、sudo、Rust 或 Python。请在 Linux、WSL2、macOS 的终端或 Windows Git Bash 执行。自动选择 x64 或 ARM64。安装需要 curl、sh、tar、sha256sum 或 shasum 等常用工具，Windows Git Bash 还需 unzip。无需改动系统配置。

[查看脚本](https://github.com/Auntie233/AIR-Dao/blob/main/install.sh) · [正式版发行包与 SHA256SUMS](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.2.0)

## 一键安装并配置 MCP

不带参数的命令只安装 AIR。要同时配置 MCP，请在客户端 CLI 所在的系统执行下列命令之一。Windows 原生客户端使用 Git Bash，WSL 里的客户端使用 WSL 终端。官网安装脚本支持这些参数，1.0.0 发行附件中原有的安装脚本只安装 AIR。

```sh
# Codex
curl -fsSL https://air.auntie.top/install.sh | sh -s -- codex
```

```sh
# Claude Code
curl -fsSL https://air.auntie.top/install.sh | sh -s -- claude
```

```sh
# Gemini CLI
curl -fsSL https://air.auntie.top/install.sh | sh -s -- gemini
```

- 请先确保对应的 `codex`、`claude` 或 `gemini` 在 PATH 中。Claude Code 和 Gemini CLI 注册时需要 `node` 检查用户配置，运行 AIR 本身无需 Node.js。含注释的 JSON、旧版 Claude 配置、链接文件或带环境变量引用的 Gemini MCP 配置请[手动接入](https://github.com/Auntie233/AIR-Dao#接入-mcp)。
- 安装器调用所选 CLI，把本次安装的程序绝对路径和参数 `--mcp` 注册为用户级 stdio 服务 `air`（1.2.0 默认即精简回显）。不授予项目或文件访问权限，不跳过客户端的确认流程。不要同时用其他程序编辑客户端配置。
- 如果已有同名服务，会保留旧配置并提示检查。此时请核实原命令和权限，特别是旧版本路径或已禁用的配置。注册失败会返回非零状态，已装好的 AIR 仍可使用。修复后可用相同命令重试。
- 重启客户端，查看 `air_session`，试发 `{"program":"find-cap base:* brief"}`。每页最多返回八个内置能力。若 `next` 为 `base:review-batch`，再发送 `{"program":"find-cap base:* base:review-batch :brief"}` 查看下一页。桌面客户端需与对应 CLI 共用配置，否则请按说明手动接入。
- 卸载前先确认 `air` 指向本次安装，按客户端执行 `codex mcp remove air`、`claude mcp remove --scope user air` 或 `gemini mcp remove --scope user air`。保留自己已有的配置。

## 固定版本与自动化安装

官网短命令默认安装正式版，发行包从 GitHub Releases 下载。安装成功后会打印版本和程序路径。默认情况下，管道的退出码可能掩盖下载失败。自动化任务建议用下面的命令锁定 1.2.0，脚本下载失败时会返回非零退出码。

```sh
(s=$(curl -qfsSL https://github.com/Auntie233/AIR-Dao/releases/download/dao-1.2.0/install.sh) && sh -c "$s")
```

需要旧版 [1.1.0](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.1.0) 或 [1.0.0](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.0.0) 时，使用对应版本的独立安装命令。

```sh
(s=$(curl -qfsSL https://github.com/Auntie233/AIR-Dao/releases/download/dao-1.1.0/install-r2.sh) && sh -c "$s")
```

## 先检查脚本或离线安装

希望分步执行时，先下载，阅读脚本后再运行。若下载失败，请先检查网络及 GitHub 可达性。

```sh
curl -qfSL https://github.com/Auntie233/AIR-Dao/releases/download/dao-1.2.0/install.sh -o install.sh
```

仅在下载成功并检查本次下载的脚本后，运行下面这条命令。

```sh
sh ./install.sh
```

离线安装时把本版本的脚本和对应系统的发行包放进同一目录，保留原文件名，在该目录执行以下命令。

```sh
AIR_PACKAGE_DIR="$PWD" sh ./install.sh
```

脚本会在解压前核对内置的发行包 SHA-256，安装前检查版本。手动解压时请先核对发行页的 SHA256SUMS。Windows PowerShell 可用 `Get-FileHash`，macOS 可用 `shasum -a 256`，Linux 可用 `sha256sum`。发行包未做发行商签名或 macOS 公证。

## 安装位置与验证

默认前缀是 `~/.local`。如需改动，请在安装前执行 `export AIR_PREFIX="$HOME/air-trial"`。安装器保留完整的说明、许可和示例，会打印可执行文件的绝对路径。若 bin 目录已有同名命令，安装器会保留旧命令。它不会修改 PATH、启动文件或后台服务。只有指定客户端时才会尝试注册 MCP。

进入安装器打印的程序所在版本目录，执行以下命令。Windows Git Bash 下用 `./air-dao.exe`。

```sh
./air-dao --version
./air-dao --mcp --help
./air-dao --ir examples/orders.air
```

版本应为 1.2.0，对账结果应为 139.5。MCP 客户端使用绝对路径和参数 `["--mcp"]` 即可默认启用精简回显，默认不共享文件（需要 `structuredContent` 时改用 `["--mcp","--full"]`）。配置示例见安装目录中的 README.md。Windows 原生客户端可在 Git Bash 中用 `cygpath -m "$PWD/air-dao.exe"` 取得路径。

手动解压时请使用空目录，保留压缩包根目录的文件。使用 tar 时不要加 `--strip-components=1`。

升级后检查实际运行的路径和 `--version`。已有同名命令和 MCP 配置会保留旧路径。Linux 和 macOS 私库用户请在可信宿主上确认原验证样本仍适用，再用安装器打印的 1.2.0 绝对路径执行 `"/absolute/path/to/air-dao" --catalog PATH --verify NAME < cases.json`。旧版本的验证记录显示为 `stale`，重新验证通过后才会生成调用示例。

## 重装与卸载

相同版本目录内容不同会停止，换空前缀即可。意外中断后若产生 .lock 空目录，请先确认没有安装进程再移除该空目录。卸载前先确认 bin 下的命令和本版程序确为同一文件，仅移除安装器创建的链接及对应版本目录。保留原有命令、用户程序与数据。

[权利说明](https://github.com/Auntie233/AIR-Dao/blob/dao-1.2.0/LICENSE)
