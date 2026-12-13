#!/bin/bash
# Inspect the final downloads in a temporary folder. Only --notarize-dmg
# submits a signed disk image to Apple. The app ticket is already stapled by the builder.
set -euo pipefail
shopt -s nullglob dotglob
arch="${1:-}"
case "$arch" in
  arm64) cpu=arm64; folder=mac-arm64 ;;
  x64) cpu=x86_64; folder=mac ;;
  *) echo 'Expected arm64 or x64' >&2; exit 1 ;;
esac
[[ $# == 1 || ($# == 2 && $2 == --notarize-dmg) ]] || exit 1
: "${APPLE_TEAM_ID:?Set the expected Apple team ID}"
version="$(node -p 'require("./package.json").version')"
base="dist/socialstreamninja_mac_v${version}_${arch}"
zip="$base.zip"
dmg="$base.dmg"
original="dist/$folder/socialstream.app"
test -s "$zip"
test -s "$dmg"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/ssapp-mac-check.XXXXXXXX")"
mount="$tmp/mount"
mkdir "$mount"
cleanup() {
  if mount | grep -Fq " on $mount ("; then
    hdiutil detach "$mount" || exit 1
  fi
  rm -rf "$tmp"
}
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

check_identity() {
  local signature
  codesign --verify --deep --strict "$1"
  signature="$(codesign --display --verbose=4 "$1" 2>&1)"
  grep -q '^Authority=Developer ID Application:' <<< "$signature"
  grep -Fxq "TeamIdentifier=$APPLE_TEAM_ID" <<< "$signature"
}
check_app() {
  local app="$1" plist="$1/Contents/Info.plist" binary minimum
  test -d "$app"
  test ! -L "$app"
  check_identity "$app"
  xcrun stapler validate "$app"
  spctl --assess --type execute --verbose=2 "$app"
  test "$(plutil -extract CFBundleIdentifier raw "$plist")" = socialstream.electron
  test "$(plutil -extract CFBundleShortVersionString raw "$plist")" = "$version"
  minimum="$(plutil -extract LSMinimumSystemVersion raw "$plist")"
  [[ "$minimum" =~ ^[0-9]{1,3}\.[0-9]{1,3}(\.[0-9]{1,3})?$ ]]
  echo "Minimum macOS $minimum ($arch)"
  binary="$(plutil -extract CFBundleExecutable raw "$plist")"
  test "$binary" = socialstream
  test "$(lipo -archs "$app/Contents/MacOS/$binary")" = "$cpu"
  node scripts/mac-package.js "$app" "$arch"
  cmp "$app/Contents/Resources/app.asar" "$original/Contents/Resources/app.asar"
  cmp "$app/Contents/MacOS/$binary" "$original/Contents/MacOS/$binary"
}
check_app "$original"
ditto -x -k "$zip" "$tmp/zip"
files=("$tmp/zip"/*)
test "${#files[@]}" -eq 1
test "${files[0]}" = "$tmp/zip/socialstream.app"
check_app "${files[0]}"
rm -rf "$tmp/zip"

check_identity "$dmg"
if [[ "${2:-}" == --notarize-dmg ]] && ! xcrun stapler validate "$dmg" >/dev/null 2>&1; then
  if [[ -n "${APPLE_KEYCHAIN_PROFILE:-}" ]]; then
    args=(--keychain-profile "$APPLE_KEYCHAIN_PROFILE")
    if [[ -n "${APPLE_KEYCHAIN:-}" ]]; then args+=(--keychain "$APPLE_KEYCHAIN"); fi
  else
    args=(--apple-id "${APPLE_ID:?}" --password "${APPLE_APP_SPECIFIC_PASSWORD:?}" --team-id "$APPLE_TEAM_ID")
  fi
  xcrun notarytool submit "$dmg" "${args[@]}" --wait --output-format json > "$tmp/notary.json"
  plutil -extract id raw "$tmp/notary.json"
  test "$(plutil -extract status raw "$tmp/notary.json")" = Accepted
  xcrun stapler staple "$dmg"
fi
check_identity "$dmg"
xcrun stapler validate "$dmg"
spctl --assess --type open --context context:primary-signature --verbose=2 "$dmg"
hdiutil attach -readonly -nobrowse -noautoopen -mountpoint "$mount" "$dmg"
for file in "$mount"/*; do
  case "${file##*/}" in
    socialstream.app|Applications|.background.tiff|.background|.DS_Store|.VolumeIcon.icns|.fseventsd|.Trashes|.Spotlight-V100|.metadata_never_index) ;;
    *) echo "Unexpected disk image entry: ${file##*/}" >&2; exit 1 ;;
  esac
done
test "$(readlink "$mount/Applications")" = /Applications
check_app "$mount/socialstream.app"
hdiutil detach "$mount"
shasum -a 256 "$zip" "$dmg"
