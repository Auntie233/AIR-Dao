#!/bin/sh
# AIR Dao. Install one verified official archive without sudo.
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
    # Keep pinned pre-1.1.1 installers compatible. Never rewrite an existing registration.
    case "$version" in
        1.0.*|1.1.0*) mode=full; set -- --mcp ;;
        *) mode=compact; set -- --mcp --simp ;;
    esac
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
            codex mcp add air -- "$program" "$@" >/dev/null 2>&1 ||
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
                    const [client, phase, program, mode] = process.argv.slice(1);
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
                        const expected = mode === "compact" ? ["--mcp", "--simp"] : ["--mcp"];
                        if (!s || s.command !== program ||
                            JSON.stringify(s.args) !== JSON.stringify(expected)) process.exit(1);
                    }
                ' "$client" "$1" "$program" "$mode" >/dev/null 2>&1
            }
            check_air_json before || {
                case "$?" in
                    2) existing ;;
                    3) fail 'Gemini path or settings contain variable references. Use manual setup' ;;
                esac
                fail "Cannot verify $client user settings. Use manual setup"
            }
            if [ "$client" = claude ]; then
                claude mcp add --transport stdio --scope user air -- "$program" "$@" >/dev/null 2>&1 ||
                    fail 'Claude Code registration failed'
            else
                gemini mcp add --scope user --transport stdio air "$program" -- "$@" >/dev/null 2>&1 ||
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
    version=1.1.1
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
        linux-x86_64) expected=663590e5e4678125782998cd4959400c141c06d2ba2998c6410196d3d6e25371 ;;
        linux-aarch64) expected=42aae966842e11114cfdc00418577e9b84e92cbf72461c1dc5193ccca24ced3e ;;
        windows-x86_64) expected=f77d61e06303c4926d588b73b9a3b88666304fcd07cb9bd8fc7cbcc03a554a8a ;;
        windows-aarch64) expected=5eb6ad3b08feb9c71c47d85c71ba6ece1e26126c4c95ca7e96d6d4f4404f40b9 ;;
        macos-x86_64) expected=e1cffeb32931df1b48b6d0c18cc7145c1bd3e84d67ce62c0324a91678af25ff8 ;;
        macos-aarch64) expected=3be8d4b2985b1a53ad7e56bfe365c6fb157959a2b05b4bb8e49ac7cafd0fc4a7 ;;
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
    # 1.1.1 reports exactly one version line.
    [ "$info" = "air $version" ] || fail 'Unexpected executable version'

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
