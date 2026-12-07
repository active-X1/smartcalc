# Publishing SmartCalc Pro on Google Play

Package name: `com.cyrusakacha.smartcalc` (permanent once published).

## 1. One-time: create your upload key
```bash
keytool -genkeypair -v -keystore upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 upload-keystore.jks      # macOS: base64 -i upload-keystore.jks
```
Keep `upload-keystore.jks` and its passwords somewhere safe (never commit them).
When you create the app in Play Console, keep **Play App Signing** on: Google holds the real signing key, so a lost upload key can be reset.

## 2. Add four GitHub secrets
Repo → Settings → Secrets and variables → Actions → New repository secret

| Secret | Value |
|---|---|
| `KEYSTORE_BASE64` | the long base64 text from the command above |
| `KEYSTORE_PASSWORD` | the keystore password |
| `KEY_ALIAS` | `upload` |
| `KEY_PASSWORD` | the key password |

## 3. Build the bundle
Actions → **Build Play Store AAB** → Run workflow. Download `SmartCalc-Pro-Play-AAB` from the run page and upload the `.aab`
in Play Console. `versionCode` goes up automatically on every run (Play requires that).
The Play build targets Android 16 (API 36) by upgrading to Capacitor 8 inside the workflow, and hides the in-app
"Support the developer" screen. Your normal **Build APK** workflow is unchanged.

## 4. Play Console checklist
1. Create a developer account ($25 one-time, identity verification).
2. Create app → package name `com.cyrusakacha.smartcalc` is taken from your first upload.
3. Testing → **Closed testing** → upload the AAB → add at least 12 testers → keep them opted in for 14 days (personal accounts).
4. Fill in: Privacy policy URL, Data safety, Content rating, Target audience, App category, Store listing (icon 512×512 is `resources/icon-512.png`, feature graphic 1024×500, 2+ phone screenshots).
5. After the 14 days, apply for production access, then release.
