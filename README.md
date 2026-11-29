# SmartCalc Pro

Scientific calculator + tools + AI study companion, packaged as an Android app with Capacitor.

- **Calculator** (opens first): Simple / Scientific toggle. Scrollable scientific keys on top (sin, cos, tan, inverses, hyperbolics, log, ln, log₂, √, ∛, x², x³, xʸ, 10ˣ, eˣ, 1/x, x!, |x|, π, e, mod, Ans, Rand, Deg/Rad), number pad below, history, live result preview. Uses a safe parser (no `eval`).
- **Back arrow (top-left)** → Tools: AI Study Companion, Age Calculator, Currency (live rates, offline fallback), Unit Converter, theme toggle.
- **AI Study Companion** (OpenRouter): step-by-step tutor for Math, Physics and Chemistry. Attach photos (up to 4) and it reads and teaches the problem. Sidebar of saved chats. **A chat is only stored if you tap the bookmark**; unsaved chats are gone when you leave them. Once saved, new messages update it automatically.

## Get the APK (easiest: GitHub Actions)
1. Create a GitHub repo and push this folder.
2. Open the **Actions** tab → **Build APK** → *Run workflow* (it also runs on every push).
3. When it finishes, download **SmartCalc-Pro-APK** from the run page, unzip, and install `app-debug.apk` on your phone (allow "install unknown apps").

## Build locally
Needs Node 18+, JDK 17 and the Android SDK (`ANDROID_HOME` set).
```
npm test          # calculator engine tests
npm run apk       # -> android/app/build/outputs/apk/debug/app-debug.apk
```
Or `npx cap add android && npx cap open android` and build from Android Studio.

## First run
Tools → AI Study Companion → **Settings**: paste your OpenRouter key (openrouter.ai/keys) and pick a model.
For photo problems choose a model with image input; the Settings list suggests only those when online.
The key is stored on the device only and sent only to OpenRouter.

## Try it in a browser
`npm run serve` (or open `www/index.html`).

## Later
- Custom icon/splash: `npm i -D @capacitor/assets`, add `assets/icon.png` (1024px), run `npx capacitor-assets generate --android`.
- Play Store release needs a signed release build (`./gradlew bundleRelease`) and your own keystore.
