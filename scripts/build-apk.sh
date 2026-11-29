#!/usr/bin/env bash
# Builds a debug APK. Needs Node 18+, JDK 17 and the Android SDK (GitHub Actions has all of them).
set -e
npm install
[ -d android ] || npx cap add android
MAN=android/app/src/main/AndroidManifest.xml
# camera permission so the image picker can offer "Take photo"
grep -q "android.permission.CAMERA" "$MAN" || sed -i 's#<uses-permission android:name="android.permission.INTERNET" */>#&\n    <uses-permission android:name="android.permission.CAMERA" />#' "$MAN"
npx cap sync android
(cd android && chmod +x gradlew && ./gradlew assembleDebug)
echo "APK ready: android/app/build/outputs/apk/debug/app-debug.apk"
