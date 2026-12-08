#!/usr/bin/env bash
# Screenshot every screen on a set of iOS simulators / Android emulators, in light mode at the
# default text size and in dark mode at the largest text size, for layout review.
#
#   scripts/screenshot-matrix.sh ios|android|all [--build] [--only <device name>]
#
#   --build   build and install a fresh Release app first (otherwise reuse the last build)
#   --only    run a single device from the list below, e.g. --only "iPhone SE (3rd generation)"
#
# Output: screenshots/<platform>/<device>/<variant>/NN-screen.png (gitignored).
# Release builds are used because the flows clear app state, which leaves a dev build on the
# Expo dev launcher. Needs Maestro (~/.maestro/bin), Xcode and/or the Android SDK.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

APP_ID="${APP_ID:-com.mpnlookuprn.development}"
FLOW="$ROOT/.maestro/screenshots/screens.yaml"
OUT="$ROOT/screenshots"
MAESTRO="${MAESTRO:-$(command -v maestro || echo "$HOME/.maestro/bin/maestro")}"
ANDROID_SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
ADB="$ANDROID_SDK/platform-tools/adb"
EMULATOR="$ANDROID_SDK/emulator/emulator"
# Prefer Homebrew's CocoaPods: a Ruby version manager's shim (rbenv/RVM) can shadow it without pod installed
POD="${POD:-$( [ -x /opt/homebrew/bin/pod ] && echo /opt/homebrew/bin/pod || command -v pod || echo pod)}"

# Small phone (home button, no notch), current phone (Dynamic Island), tablet.
IOS_DEVICES=("iPhone SE (3rd generation)" "iPhone 18 Pro" "iPad (A16)")
# Small phone (360x640 dp) and large phone (Pixel 9 Pro). AVD names from `emulator -list-avds`.
ANDROID_DEVICES=("Small_Phone_API_36" "Pixel9Pro")
VARIANTS=("light-default" "dark-largest")

IOS_APP="$ROOT/ios/build/Build/Products/Release-iphonesimulator/mpnlookuprn.app"
ANDROID_APK="$ROOT/android/app/build/outputs/apk/release/app-release.apk"

platform="${1:-}"
shift || true
build=false
only=""
while [ $# -gt 0 ]; do
  case "$1" in
    --build) build=true ;;
    --only) only="$2"; shift ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

log() { printf '\n== %s\n' "$*"; }

FAILED=()

run_flow() { # <device id for maestro> <shot dir>
  local dir="$2"
  rm -rf "$dir"
  mkdir -p "$dir"
  # takeScreenshot only writes inside the run's output folder, so point that at the shot dir.
  # A failed pass (e.g. a button pushed off screen) is a finding, not a reason to stop the matrix.
  if ! "$MAESTRO" --device "$1" test "$FLOW" --env APP_ID="$APP_ID" --test-output-dir "$dir/maestro"; then
    FAILED+=("$dir")
  fi
  # Flatten: the named screenshots, plus the screen Maestro saw when a step failed
  find "$dir/maestro" -path '*/takeScreenshot/*.png' -exec cp {} "$dir/" \;
  find "$dir/maestro" -path "$dir/maestro/*/screenshots/*.png" -exec sh -c 'cp "$1" "$2/FAILED-$(basename "$1")"' _ {} "$dir" \;
}

# ---------- iOS ----------

ios_udid() { # newest available runtime that has a device with this exact name
  xcrun simctl list devices available -j | python3 -c '
import json, sys
name = sys.argv[1]
devices = json.load(sys.stdin)["devices"]
def version(rt):
    return [int(p) for p in rt.split("iOS-")[1].split("-")[:2]] if "iOS-" in rt else [0]
for rt in sorted(devices, key=version, reverse=True):
    for d in devices[rt]:
        if d["name"] == name:
            print(d["udid"]); sys.exit(0)
sys.exit(1)' "$1"
}

build_ios() {
  log "Building iOS Release for the simulator"
  # RVM's gem variables break Homebrew's CocoaPods; unsetting them is harmless elsewhere.
  [ -d ios ] || env -u GEM_PATH -u GEM_HOME pnpm prebuild --platform ios --no-install
  (cd ios && env -u GEM_PATH -u GEM_HOME "$POD" install >/dev/null)
  SENTRY_DISABLE_AUTO_UPLOAD=true xcodebuild \
    -workspace ios/mpnlookuprn.xcworkspace -scheme mpnlookuprn -configuration Release \
    -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
    -derivedDataPath ios/build CODE_SIGNING_ALLOWED=NO -quiet
}

run_ios() {
  $build && build_ios
  [ -d "$IOS_APP" ] || { echo "No iOS Release build at $IOS_APP; rerun with --build" >&2; exit 1; }
  for device in "${IOS_DEVICES[@]}"; do
    [ -n "$only" ] && [ "$only" != "$device" ] && continue
    udid="$(ios_udid "$device")" || { echo "No simulator named '$device' (xcrun simctl list devices)" >&2; continue; }
    log "iOS: $device ($udid)"
    xcrun simctl boot "$udid" 2>/dev/null || true
    xcrun simctl bootstatus "$udid" -b >/dev/null
    xcrun simctl install "$udid" "$IOS_APP"
    for variant in "${VARIANTS[@]}"; do
      case "$variant" in
        light-default) xcrun simctl ui "$udid" appearance light; xcrun simctl ui "$udid" content_size large ;;
        dark-largest) xcrun simctl ui "$udid" appearance dark; xcrun simctl ui "$udid" content_size accessibility-extra-extra-extra-large ;;
      esac
      run_flow "$udid" "$OUT/ios/$device/$variant"
    done
    # Leave the simulator as we found it
    xcrun simctl ui "$udid" appearance light
    xcrun simctl ui "$udid" content_size large
    xcrun simctl shutdown "$udid"
  done
}

# ---------- Android ----------

build_android() {
  log "Building Android Release APK"
  [ -d android ] || pnpm prebuild --platform android
  (cd android && SENTRY_DISABLE_AUTO_UPLOAD=true ./gradlew assembleRelease -q)
}

run_android() {
  $build && build_android
  [ -f "$ANDROID_APK" ] || { echo "No Android Release build at $ANDROID_APK; rerun with --build" >&2; exit 1; }
  port=5580
  serial="emulator-$port"
  for avd in "${ANDROID_DEVICES[@]}"; do
    [ -n "$only" ] && [ "$only" != "$avd" ] && continue
    log "Android: $avd ($serial)"
    "$EMULATOR" -avd "$avd" -port "$port" -no-snapshot-save -no-boot-anim -no-audio >/dev/null 2>&1 &
    "$ADB" -s "$serial" wait-for-device
    until [ "$("$ADB" -s "$serial" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ]; do sleep 2; done
    "$ADB" -s "$serial" install -r "$ANDROID_APK" >/dev/null
    for variant in "${VARIANTS[@]}"; do
      case "$variant" in
        light-default) "$ADB" -s "$serial" shell cmd uimode night no; "$ADB" -s "$serial" shell settings put system font_scale 1.0 ;;
        dark-largest) "$ADB" -s "$serial" shell cmd uimode night yes; "$ADB" -s "$serial" shell settings put system font_scale 2.0 ;;
      esac
      run_flow "$serial" "$OUT/android/$avd/$variant"
    done
    "$ADB" -s "$serial" emu kill >/dev/null
    while "$ADB" devices | grep -q "^$serial"; do sleep 1; done
  done
}

case "$platform" in
  ios) run_ios ;;
  android) run_android ;;
  all) run_ios; run_android ;;
  *) sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac

log "Screenshots in $OUT"
find "$OUT" -name '*.png' -not -path '*/maestro/*' | wc -l | xargs echo "PNG files:"
if [ ${#FAILED[@]} -gt 0 ]; then
  echo "Passes that stopped early (see FAILED-*.png and maestro/ in each):"
  printf '  %s\n' "${FAILED[@]}"
  exit 1
fi
