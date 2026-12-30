#!/bin/bash
# Builds XVII.apk without Gradle. Usage: KEYS=/path/to/signing ./build.sh   (apt: aapt apksigner zipalign dalvik-exchange, plus an android.jar)
set -euo pipefail; cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; KEYS=${KEYS:?folder holding xvii.keystore and password.txt}
VC=${VERSION_CODE:-1}; VN=${VERSION_NAME:-1.0}
rm -rf out; mkdir -p out/cls out/assets out/dex; cp ../dist-single/index.html out/assets/
javac --release 8 -nowarn -Xlint:-options -cp "$JAR" -d out/cls src/app/xvii/life/Main.java
dalvik-exchange --dex --output=out/dex/classes.dex out/cls
aapt package -f -M AndroidManifest.xml -S res -A out/assets -I "$JAR" --min-sdk-version 24 --target-sdk-version 34 --version-code "$VC" --version-name "$VN" -F out/raw.apk out/dex
zipalign -f 4 out/raw.apk out/aligned.apk
apksigner sign --ks "$KEYS/xvii.keystore" --ks-key-alias xvii --ks-pass "file:$KEYS/password.txt" --out out/XVII.apk out/aligned.apk
apksigner verify --verbose --min-sdk-version 24 out/XVII.apk
