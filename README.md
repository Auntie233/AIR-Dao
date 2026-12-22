# AIR Dao 1.1.0-preview.13

联合制作人 · Taihao × Codex

这次的探索，下次直接用。Preview.13 能从已验证的私有配方生成调用模板。给出公开参数后，还能生成可以直接提交给当前会话的程序。

## 安装预览版

适用于 Linux、WSL2、macOS 和 Windows Git Bash，支持 x64 与 ARM64。无需登录 GitHub，无需 sudo。

```sh
curl -fsSL https://github.com/Auntie233/AIR-Dao/releases/download/dao-1.1.0-preview.13/install.sh | sh
```

自动化任务请用下面的命令。下载失败时会返回错误并停止执行。

```sh
script=$(curl -fsSL https://github.com/Auntie233/AIR-Dao/releases/download/dao-1.1.0-preview.13/install.sh) && printf '%s\n' "$script" | sh
```

安装器先校验平台包的 SHA-256，随后打印版本和可执行文件路径。若已有 `air-dao`，原命令保持不变，请用打印的完整路径启动预览版。默认不修改 MCP 配置。[首页的安装命令](https://air.auntie.top/)仍提供稳定版。

也可在[发行页](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.1.0-preview.13)下载对应平台的压缩包与 `SHA256SUMS`。在解压目录运行 `./air-dao --ir examples/orders.air` 应得到 `139.5`。Windows 用 `air-dao.exe`。原生 MCP 和命令行均无需 Python 或 Rust。

## 这次可以试什么

- 使用 `--stdin` 接收数据，按多列稳定排序，按组维护状态，一次分组计算多个指标。
- 在 Linux 或 macOS 上接入私有配方库，用 `find-cap ?depot :example` 同时获取用途、验证记录和调用模板。只有唯一命中且当前版本通过验证时才提供模板。
- 已知配方名时，用 `inspect r17 example` 获取占位符模板，或用 `inspect r17 example today.csv 12` 填入公开参数。生成示例只做编译检查，核对后再把程序发给同一会话执行。

`r17` 和 `today.csv` 是示意名称。发行包不含私库数据。显式给出的参数会回显，请勿传入敏感值。样本验证只覆盖已测试的情况。详见 `--spec recipes`。

Windows 暂不支持私有 `--catalog`。Linux x64 和 Windows x64 已运行随包测试，其他四个目标已交叉编译，尚未实机验证。发行包未经发行商签名或 macOS 公证。

保留所有权利，允许从官方发行页下载并在本地安装、运行和验证。未经许可不得再分发。详见包内 LICENSE 和 THIRD_PARTY。
