# AIR Dao 1.2.0

**这次的探索，下次直接用。** 用 AIR 查源码、核对数据、预览补丁，把验证过的步骤保存成可以换参重放的配方。

[发给 AI 的使用案例](https://air.auntie.top/docs/) · [技术参考](https://air.auntie.top/docs/reference.html) · [AI 速查表](https://air.auntie.top/docs/agent.md) · [AIR 与 Python 实测](https://air.auntie.top/docs/benchmarks/)

## 1.2.0 原生脚本

多份日志或 JSONL 可在一条管道里筛选、跨文件去重、分组汇总。运行 `air-dao --guide native jsonl` 获取一段可改写的示例，也可选 logs、csv、json 或 sqlite。整数 sum 允许中间越界后抵消，输入和最终值须在 i64 范围内。

只有确认可信的脚本才用 `air-dao --allow-io --ir FILE`，该选项允许读写文件、访问网络和执行程序。普通入口、会话与 MCP 无法启用 io。Linux 的 air-host 须与 air-dao 一起保存在可信目录。独立的 air-host 自身就是可信入口，请勿直接用它运行未知脚本。Windows、macOS 已内置宿主。

## 一键安装正式版

```sh
curl -fsSL https://air.auntie.top/install.sh | sh
```

默认安装 **1.2.0**。如需旧版，请下载 [1.1.1](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.1.1)、[1.1.0](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.1.0) 或 [1.0.0](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.0.0)。

**免登录，无需 sudo。** 支持 Linux、WSL2、macOS 和 Windows Git Bash，自动识别 x64 或 ARM64，下载后先校验 SHA-256。运行 AIR 无需 Python、Rust 或网络。

要同时注册 MCP，在[官网](https://air.auntie.top/#install)选择已安装的客户端，或任选一条命令。

| 客户端 | 安装并注册 |
|---|---|
| Codex | `curl -fsSL https://air.auntie.top/install.sh \| sh -s -- codex` |
| Claude Code | `curl -fsSL https://air.auntie.top/install.sh \| sh -s -- claude` |
| Gemini CLI | `curl -fsSL https://air.auntie.top/install.sh \| sh -s -- gemini` |

只调用选中的客户端 CLI，写入用户级 `air`，使用本版绝对路径和 `--mcp`（1.2.0 默认即精简回显）。不授予文件访问权限，不覆盖同名配置。重启客户端后查找 `air_session`。Claude Code 和 Gemini CLI 注册时需要 Node.js 检查配置，运行 AIR 本身无需 Node.js。

[查看安装脚本](https://github.com/Auntie233/AIR-Dao/blob/main/install.sh) · [手动下载六个平台的发行包](https://github.com/Auntie233/AIR-Dao/releases/tag/dao-1.2.0) · [安装与卸载](https://github.com/Auntie233/AIR-Dao/blob/main/INSTALL.md)

1.2.0 默认全面启用精简回显与速查帮助（`--mcp`、`--session`、`-e`、`--ir` 与 `--help` 均无需再加 `--simp`）；需要完整 JSON 元数据、完整帮助或 `structuredContent` 时加 `--full`。同时保留标准输入、MCP 内联数据、稳定排序、多指标分组、按条件累计，以及可按用途检索、验证并生成调用示例的私有配方目录。

## 第一次运行

安装器会打印可执行文件路径。进入它所在的版本目录，在终端运行以下命令。Windows 下用 `./air-dao.exe`。

```sh
./air-dao --version
./air-dao --ir examples/orders.air
```

第二条命令会核对两份随包数据，筛选差额至少为 19.50 的订单，输出总差额 `139.5`。安装时保留已有同名命令，系统里装过旧版时请认准安装器打印的路径。

## 接入 MCP

客户端使用 stdio，把 `command` 换成安装器打印的绝对路径。Windows Git Bash 会自动打印 `C:/…/air-dao.exe` 形式的原生路径。默认不授权任何文件。

```json
{
  "mcpServers": {
    "air": {
      "command": "/absolute/path/air-dao",
      "args": ["--mcp"]
    }
  }
}
```

1.2.0 默认使用精简回显：单值直接返回该值，表格以列名数组开头，并省略 `structuredContent`。需要完整元数据的客户端请改为 `["--mcp", "--full"]`。通过 `air_session` 发送 `{"program":"find-cap base:* brief"}` 查看内置配方。内置九份配方，每页最多八份，若返回 `next`，把它填在查询词后继续查看，例如 `find-cap base:* base:review-batch :brief`。想保留探索过程，先单独发送 `{"program":"history on"}`。用 `{"spec":"recipes"}` 查看导出和重放方法。

只在需要浏览可信本地项目时，将 args 换为 `["--mcp","--project","/absolute/repo","--include",".java,.xml"]`。允许读取目录下所有匹配的可见文件，包括以后新增的文件及被 Git 忽略的文件，扩展名按 ASCII 忽略大小写。只分享个别文件时请用 `--root` 和 `--file`，详见 `air-dao --mcp --help`。MCP 只生成补丁预览，不会应用修改。

---

[保留所有权利](LICENSE) · 第三方许可见发行包内的 `THIRD_PARTY/`。
