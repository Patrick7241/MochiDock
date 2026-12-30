#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p .build
stage=$(mktemp -d .build/stage.XXXXXXXX)
app="$stage/MochiDock.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources/docs/assets" "$app/Contents/Resources/bin"
swiftc -swift-version 5 -target "$(uname -m)-apple-macosx14.0" -O Sources/*.swift -o "$app/Contents/MacOS/MochiDock"
cp Sources/Info.plist "$app/Contents/"
cp Sources/Mochi.icns "$app/Contents/Resources/"
cp -R docs/assets/cat docs/assets/star "$app/Contents/Resources/docs/assets/"
cp docs/app.html docs/app.css docs/app.js docs/i18n.js docs/life.js docs/games.js "$app/Contents/Resources/docs/"
cp bin/mochi-notify "$app/Contents/Resources/bin/mochi-notify"
chmod 755 "$app/Contents/Resources/bin/mochi-notify"
codesign --force --sign - "$app"
codesign --verify --strict "$app"
if [[ -e .build/MochiDock.app ]]; then mv .build/MochiDock.app "$stage/previous.app"; fi
mv "$app" .build/MochiDock.app
if [[ -d "$stage/previous.app" ]]; then rm -r "$stage/previous.app"; fi
rmdir "$stage"
