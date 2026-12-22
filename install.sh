#!/bin/sh
# AIR Dao · Taihao × Codex. Install one verified official archive without sudo.
set -eu
umask 077

fail() {
    printf 'AIR: %s\n' "$*" >&2
    exit 1
}

# Run only the selected CLI in a private staging directory.
# Pass no project, files or automatic tool approvals.
register_air_mcp() (
    cd "$work" || exit 1
    client=$1
    command -v "$client" >/dev/null 2>&1 || fail "$client CLI not found in PATH"
    existing() {
        printf 'AIR: %s already has a server named air. Kept it unchanged. Check its path and permissions.\n' "$client" >&2
        exit 0
    }
    case "$client" in
        codex)
            case "${CODEX_HOME:-}" in
                ''|/*) ;;
                [A-Za-z]:[\\/]*) [ "$os" = windows ] || fail 'Use an absolute CODEX_HOME' ;;
                *) fail 'Use an absolute CODEX_HOME' ;;
            esac
            # add replaces an existing entry. Only proceed on the explicit missing-name error.
            if codex mcp get air --json > /dev/null 2>"$work/status"; then
                existing
            fi
            grep -Fxq "Error: No MCP server named 'air' found." "$work/status" ||
                fail 'Cannot verify Codex configuration. Check codex mcp get air'
            codex mcp add air -- "$program" --mcp >/dev/null 2>&1 ||
                fail 'Codex registration failed'
            codex mcp get air --json >/dev/null 2>&1 ||
                fail 'Cannot confirm Codex registration'
            ;;
        claude|gemini)
            # Claude may rebuild malformed JSON. Gemini can overwrite a duplicate.
            # Check without printing settings or connecting to other servers.
            command -v node >/dev/null 2>&1 || fail "$client setup requires node to verify settings"
            check_air_json() {
                node -e '
                    const fs = require("node:fs"), path = require("node:path");
                    const [client, phase, program] = process.argv.slice(1);
                    const user = require("node:os").homedir();
                    const home = client === "gemini" ? process.env.GEMINI_CLI_HOME || user
                                                      : process.env.CLAUDE_CONFIG_DIR || user;
                    if (!path.isAbsolute(home)) process.exit(1);
                    const file = client === "gemini" ? path.join(home, ".gemini", "settings.json")
                                                     : path.join(home, ".claude.json");
                    const stat = name => fs.lstatSync(name, {throwIfNoEntry:false});
                    if (client === "claude" && stat(path.join(process.env.CLAUDE_CONFIG_DIR ||
                        path.join(user, ".claude"), ".config.json"))) process.exit(1);
                    const info = stat(file);
                    if (info && (!info.isFile() || info.nlink !== 1)) process.exit(1);
                    const config = info ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
                    const object = value => value && typeof value === "object" && !Array.isArray(value);
                    if (!object(config)) process.exit(1);
                    const servers = config.mcpServers === undefined ? {} : config.mcpServers;
                    if (!object(servers)) process.exit(1);
                    if (phase === "before") {
                        if (Object.hasOwn(servers, "air")) process.exit(2);
                        // Gemini rewrites the entire server map after expanding variables.
                        const variable = /\$[\w{]/;
                        if (client === "gemini" &&
                            (variable.test(program) || variable.test(JSON.stringify(servers)))) {
                            process.exit(3);
                        }
                    } else {
                        const s = servers.air;
                        if (!s || s.command !== program || !Array.isArray(s.args) ||
                            s.args.length !== 1 || s.args[0] !== "--mcp") process.exit(1);
                    }
                ' "$client" "$1" "$program" >/dev/null 2>&1
            }
            check_air_json before || {
                case "$?" in
                    2) existing ;;
                    3) fail 'Gemini path or settings contain variable references. Use manual setup' ;;
                esac
                fail "Cannot verify $client user settings. Use manual setup"
            }
            if [ "$client" = claude ]; then
                claude mcp add --transport stdio --scope user air -- "$program" --mcp >/dev/null 2>&1 ||
                    fail 'Claude Code registration failed'
            else
                gemini mcp add --scope user --transport stdio air "$program" -- --mcp >/dev/null 2>&1 ||
                    fail 'Gemini CLI registration failed'
            fi
            check_air_json after || fail "Cannot confirm $client registration"
            ;;
    esac
    printf 'AIR: registered air in %s user settings. Restart the client and look for air_session.\n' "$client" >&2
)

install_air_dao() (
    case "$#" in 0) client=none ;; 1) client=$1 ;; *) fail "Choose one client" ;; esac
    case "$client" in none|codex|claude|gemini) ;; *) fail "Expected codex, claude or gemini" ;; esac
    version=1.1.0-preview.13
    tag=dao-$version
    repo=Auntie233/AIR-Dao
    prefix=${AIR_PREFIX:-"${HOME:?}/.local"}
    case "$prefix" in /*) ;; *) fail 'AIR_PREFIX must be an absolute path' ;; esac
    cpu=$(uname -m)
    exe=air-dao
    suffix=tar.gz
    case "$(uname -s)" in
        Linux) os=linux ;;
        Darwin) os=macos ;;
        MINGW*|MSYS*)
            os=windows
            cpu=${PROCESSOR_ARCHITEW6432:-${PROCESSOR_ARCHITECTURE:-$cpu}}
            exe=air-dao.exe
            suffix=zip
            ;;
        *) fail 'Use Linux, WSL2, macOS or Git Bash on Windows' ;;
    esac
    case "$cpu" in
        x86_64|amd64|AMD64) arch=x86_64 ;;
        aarch64|arm64|ARM64) arch=aarch64 ;;
        *) fail "Unsupported CPU: $cpu" ;;
    esac
    platform=$os-$arch
    asset=air-dao-$version-$platform.$suffix
    case "$platform" in
        linux-x86_64) expected=90bd8a4722d332af53fa430e58fd1b621f56155e4ee644decde1c6b083bf1fd6 ;;
        linux-aarch64) expected=f8452b6205f6aa231fea9611db0142c4861783a496b9e0025903e8e4b4a9dcc8 ;;
        windows-x86_64) expected=e7c779d2046648f880f5251169cb2dbaee86248ba2eea6f471efb939ae912d62 ;;
        windows-aarch64) expected=f3e076d53ed1785e0176cd8cf5d913e95425a58221dc9fa6ce0c4c95d901c2d6 ;;
        macos-x86_64) expected=1753db29170920e94a9e02121f7d4326d7dde68041aaec315fdf90252184e685 ;;
        macos-aarch64) expected=93d2865c95650534b38331a6958b6ef7dcd9319e19fb991e98badef56d409573 ;;
        *) fail "No archive for $platform" ;;
    esac

    base=$prefix/share/air-dao
    dest=$base/$version-$platform
    bin=$prefix/bin/$exe
    mkdir -p "$base"
    work=$(mktemp -d "$base/.install.XXXXXXXX")
    trap 'find "$work" -depth -delete' EXIT
    trap 'exit 1' HUP INT TERM
    archive=$work/$asset
    if [ -n "${AIR_PACKAGE_DIR:-}" ]; then
        cp "$AIR_PACKAGE_DIR/$asset" "$archive"
    else
        curl -qfsSL --proto '=https' --proto-redir '=https' \
            "https://github.com/$repo/releases/download/$tag/$asset" -o "$archive"
    fi
    if command -v sha256sum >/dev/null; then
        result=$(sha256sum <"$archive")
    else
        result=$(shasum -a 256 <"$archive")
    fi
    [ "${result%% *}" = "$expected" ] || fail "SHA-256 mismatch for $asset"

    stage=$work/package
    mkdir "$stage"
    if [ "$suffix" = zip ]; then
        unzip -q "$archive" -d "$stage"
    else
        tar -xzf "$archive" -C "$stage"
    fi
    chmod 700 "$stage/$exe"
    info=$("$stage/$exe" --version)
    first=$(printf '%s\n' "$info" | sed -n '1p')
    [ "$first" = "air $version" ] || fail 'Unexpected executable version'

    mkdir -p "$prefix/bin"
    lock=$dest.lock
    mkdir "$lock" || fail "Cannot acquire installer lock: $lock"
    trap 'rmdir "$lock"; find "$work" -depth -delete' EXIT
    if [ -L "$dest" ]; then
        fail "Refusing linked directory: $dest"
    elif [ -e "$dest" ]; then
        special=$(find "$dest" ! -type d ! -type f -print)
        [ -z "$special" ] || fail "Unexpected link or special file in $dest"
        if [ ! -x "$dest/$exe" ] || ! diff -qr "$stage" "$dest" >/dev/null; then
            fail "Existing installation differs or is inaccessible: $dest"
        fi
    else
        mv "$stage" "$dest"
    fi
    # Never replace a user command. A hard link also works in Git Bash.
    if [ ! -e "$bin" ] && [ ! -L "$bin" ]; then
        ln "$dest/$exe" "$bin" || fail "Cannot link $bin. Use $dest/$exe"
    fi
    if [ ! -f "$bin" ] || [ ! -x "$bin" ] || ! cmp -s "$dest/$exe" "$bin"; then
        printf 'Kept existing %s unchanged. Use the versioned path below.\n' "$bin" >&2
    fi
    program=$dest/$exe
    if [ "$os" = windows ]; then
        program=$(cygpath -m "$program")
    fi
    printf '%s\n%s\n' "$info" "$program"
    if [ "$client" != none ]; then
        register_air_mcp "$client" </dev/null || fail "AIR installed, MCP setup not confirmed. See https://github.com/Auntie233/AIR-Dao#接入-mcp"
    fi
)

# Keep the invocation after the complete function for piped installation.
install_air_dao "$@"
