#!/bin/sh
# AIR Dao. Install one verified official archive without sudo.
set -eu
umask 077

fail() {
    printf 'AIR: %s\n' "$*" >&2
    exit 1
}

install_air_dao() (
    [ "$#" -eq 0 ] || fail 'Usage: sh preview.sh'
    version=1.2.0-preview.1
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
        linux-x86_64) expected=cf32c2b4bfdefd9455d62991b05ff5100b8d7d995fe0bcc9d70283eef331ec08 ;;
        linux-aarch64) expected=94dff08307f6dda6048ad314251a1d1569097fca858b57f49f483346e0d03957 ;;
        windows-x86_64) expected=01bd4bdda95148948fc028f81fbe338c1201c03a04a594b073f8875bfb0542b6 ;;
        windows-aarch64) expected=c775e8de3da6ef8143372e2b675f57d80a037b04c1466e98ae9aed0344dc2c84 ;;
        macos-x86_64) expected=b2a91e8cbdf5c8ed93bc51f4e01ae412194587359296eed4f5e3b381bec930c0 ;;
        macos-aarch64) expected=2fdead867382187c322517c6ae398c70d6889dfc96c308c76fb4e7106555ac12 ;;
        *) fail "No archive for $platform" ;;
    esac

    base=$prefix/share/air-dao
    dest=$base/$version-$platform
    bin=$prefix/bin/air-dao-preview${exe#air-dao}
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
    printf 'Try "%s" --simp --help\n' "$program"
)

# Keep the invocation after the complete function for piped installation.
install_air_dao "$@"
