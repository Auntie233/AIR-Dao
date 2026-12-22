# AIR Dao 1.0.0 安装

## 一键安装

```sh
curl -fsSL https://air.auntie.top/install.sh | sh
```

无需 GitHub 账号、gh、sudo、Rust 或 Python。请在 Linux、WSL2、macOS 的终端或 Windows Git Bash 执行。自动选择 x64 或 ARM64。安装需要 curl、sh、tar、sha256sum 或 shasum 等常用工具，Windows Git Bash 还需 unzip。无需改动系统配置。

[查看脚本](https://github.com/Auntie233/AIR-Dao/blob/main/install.sh) · [正式发行包与 SHA256SUMS](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.0.0)

## 固定版本与自动化安装

官网短命令跟随当前稳定版，发行包从 GitHub Releases 下载。安装成功后会打印版本和程序路径。默认情况下，管道的退出码可能掩盖下载失败。自动化任务建议用下面的命令锁定 1.0.0，脚本下载失败时会返回非零退出码。

```sh
(s=$(curl -qfsSL https://github.com/Auntie233/AIR-Dao/releases/download/dao-1.0.0/install.sh) && sh -c "$s")
```

## 先检查脚本或离线安装

希望分步执行时，先下载，阅读脚本后再运行。若下载失败，请先检查网络及 GitHub 可达性。

```sh
curl -qfSL https://github.com/Auntie233/AIR-Dao/releases/download/dao-1.0.0/install.sh -o install.sh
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

默认前缀是 `~/.local`。如需改动，请在安装前执行 `export AIR_PREFIX="$HOME/air-trial"`。安装器保留完整的说明、许可和示例，最后一行打印可执行文件的绝对路径。若 bin 目录已有同名命令，安装器会保留旧命令。它不会修改 PATH、启动文件、MCP 配置或后台服务。

进入安装器打印的程序所在版本目录，执行以下命令。Windows Git Bash 下用 `./air-dao.exe`。

```sh
./air-dao --version
./air-dao --mcp --help
./air-dao --ir examples/orders.air
```

版本应为 1.0.0，对账结果应为 139.5。MCP 客户端使用绝对路径和参数 `["--mcp"]`，默认不共享文件。配置示例见安装目录中的 README.md。Windows 原生客户端可在 Git Bash 中用 `cygpath -m "$PWD/air-dao.exe"` 取得路径。

## 重装与卸载

相同版本目录内容不同会停止，换空前缀即可。意外中断后若产生 .lock 空目录，请先确认没有安装进程再移除该空目录。卸载前先确认 bin 下的命令和本版程序确为同一文件，仅移除安装器创建的链接及对应版本目录。保留原有命令、用户程序与数据。

联合制作人 · Taihao × Codex　[权利说明](https://github.com/Auntie233/AIR-Dao/blob/dao-1.0.0/LICENSE)
