#!/bin/sh
# AIR Dao · Taihao × Codex. Install one verified official archive without sudo.
set -eu
umask 077

fail() {
    printf 'AIR: %s\n' "$*" >&2
    exit 1
}

install_air_dao() (
    version=1.0.0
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
        linux-x86_64) expected=bee6c097584f9d9e3a46ba4b55b5563272063f9e9d1add98be5e2f77cb61fa73 ;;
        linux-aarch64) expected=eeef50497b95b539be5f672bf1e4585f062f1be21a181e9355385595180b0845 ;;
        windows-x86_64) expected=514d649f341fbc4f3d0e48daa79c6381616c4ae379ab0bb149155576388a55e0 ;;
        windows-aarch64) expected=843bd7bd55057742385b849a2f6058d5d8d277f7d39d1866f6d5d2fc3a9f1211 ;;
        macos-x86_64) expected=9273a344e375790ef9f4d0dcd1677d8504ce179eafc8ae7a574a6bfd96a46eac ;;
        macos-aarch64) expected=b4e35bdc5c5ff654595b9583380794bf96abc3702cda06561c59cb297dacc74d ;;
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
)

# Keep the invocation after the complete function for piped installation.
install_air_dao
