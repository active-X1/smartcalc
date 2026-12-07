#!/usr/bin/env bash
# Builds a SIGNED Android App Bundle (.aab) for Google Play.
# Needs: Node 22+, JDK 21, Android SDK, and these environment variables:
#   KEYSTORE_FILE, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD   (your upload key)
# Optional: VERSION_CODE (integer, must go up on every upload), VERSION_NAME, SUPPORT_SCREEN (true/false, default false)
set -euo pipefail

: "${KEYSTORE_FILE:?KEYSTORE_FILE is not set}" "${KEYSTORE_PASSWORD:?}" "${KEY_ALIAS:?}" "${KEY_PASSWORD:?}"
VERSION_CODE="${VERSION_CODE:-1}"
VERSION_NAME="${VERSION_NAME:-1.0.0}"
SUPPORT_SCREEN="${SUPPORT_SCREEN:-false}"

npm install
# Google Play requires apps to target Android 16 (API 36). Capacitor 8 is the first version that supports that,
# so the Play build upgrades Capacitor here without touching package.json (your APK workflow stays on Capacitor 6).
npm install --no-save @capacitor/core@^8 @capacitor/cli@^8 @capacitor/android@^8 @capacitor/app@^8

# Play-store build flags (hides the in-app "Support the developer" screen unless SUPPORT_SCREEN=true)
sed -i "s/support: true/support: ${SUPPORT_SCREEN}/" www/js/flags.js

rm -rf android
npx cap add android
npx cap sync android

# launcher icon
RES=android/app/src/main/res
find "$RES" -name 'ic_launcher*.webp' -delete 2>/dev/null || true
cp -r resources/android/res/. "$RES/"

# camera permission for "Take photo" — optional hardware so the app still installs on phones without a camera
MAN=android/app/src/main/AndroidManifest.xml
grep -q "android.permission.CAMERA" "$MAN" || sed -i 's#<uses-permission android:name="android.permission.INTERNET" */>#&\n    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />#' "$MAN"

# version
GRADLE=android/app/build.gradle
sed -i -E "s/versionCode[ =]+[0-9]+/versionCode ${VERSION_CODE}/; s/versionName[ =]+\"[^\"]*\"/versionName \"${VERSION_NAME}\"/" "$GRADLE"

grep -E "targetSdk|compileSdk" android/variables.gradle || true
(cd android && chmod +x gradlew && ./gradlew bundleRelease)

AAB=$(find android/app/build/outputs/bundle/release -name '*.aab' | head -n 1)
[ -n "$AAB" ] || { echo "No .aab was produced"; exit 1; }
OUT=android/app/build/outputs/bundle/release/SmartCalc-Pro-release.aab
cp "$AAB" "$OUT"

# sign with your upload key
jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore "$KEYSTORE_FILE" -storepass "$KEYSTORE_PASSWORD" -keypass "$KEY_PASSWORD" "$OUT" "$KEY_ALIAS"
jarsigner -verify "$OUT" | head -n 3
echo "AAB ready: $OUT (versionCode ${VERSION_CODE}, versionName ${VERSION_NAME})"
