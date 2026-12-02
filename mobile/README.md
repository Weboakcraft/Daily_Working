# Daily Tracker — Android and iOS app

On the phone the app is called **Daily Tracker** and uses its own icon (`mobile/resources/app-logo-source.png`, navy frame).
The website keeps its own logo and favicon.

The app is the same tracker as the website, packaged with [Capacitor](https://capacitorjs.com). The web files at the
repository root (`*.html`, `css/`, `js/`, `assets/`) are copied into the app at build time, so every change to the
website also reaches the next app build. The app talks to the same Apps Script server and Google Sheet.

## Getting the app

**Android (APK)** — newest version, always at this link:
https://github.com/Weboakcraft/daily_working/releases/latest/download/Oakcraft-Daily-Tracker.apk

1. Open the link on the Android phone and download the file.
2. Open it. If Android asks, allow your browser / Files app to "Install unknown apps".
3. Press Install. Later versions install over the old one; nobody needs to sign in again.

**iPhone** — iOS does not use APK files. Two ways:

- **Now, free:** open the tracker website in Safari, press Share → *Add to Home Screen*. It opens full screen like an app.
- **Real iOS app:** needs an Apple Developer account (USD 99/year). With it, the unsigned `.ipa` from the release can be
  signed and shared through TestFlight or Ad Hoc distribution. Ask to add signing to the workflow once the account exists.

## How builds happen

`.github/workflows/mobile-apps.yml` runs on every push to `main` that changes the app, and can be run by hand from
**Actions → Build mobile apps → Run workflow**. It builds:

- `Oakcraft-Daily-Tracker.apk` — signed release APK (Ubuntu runner)
- `Oakcraft-Daily-Tracker-iOS-unsigned.ipa` — iOS build without Apple signing (macOS runner)

and publishes both as a GitHub Release tagged `app-v<APP_VERSION>-build<N>`. The version name comes from
`APP_VERSION` in `js/config.js`; the build number increases on every run.

## Signing key (Android)

Phones only accept an update signed with the same key as the installed app. The key is never stored in this
(public) repository; the workflow reads it from repository secrets. In **Settings → Secrets and variables → Actions**
add:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | the keystore file as one line of base64 (`base64 -w0 oakcraft-release.jks`) |
| `ANDROID_KEYSTORE_PASSWORD` | the keystore password |
| `ANDROID_KEY_ALIAS` | `oakcraft` |
| `ANDROID_KEY_PASSWORD` | the key password |

Use the **same** keystore, or every phone will have to uninstall the app before the next update. Until the secrets
are added, each build is signed with a temporary key (the run shows a warning), so keep the keystore file safe and add
the secrets before handing the app to everyone.

## What behaves differently in the app

- Excel / CSV exports open the phone's share sheet (save to Files, Drive, WhatsApp, email) instead of downloading.
- *Send on WhatsApp* hands the message straight to the WhatsApp app.
- PDF export (print) is not available inside the app; use Excel or CSV, or the website.

## Building on a computer (optional)

```
cd mobile
npm ci
node copy-web.mjs
npx cap add android      # or: npx cap add ios  (macOS + Xcode)
npx cap sync
npx cap open android     # opens Android Studio
```

## Google Play

Each release also has `Oakcraft-Daily-Tracker-PlayStore.aab`, the file Google Play asks for. The app targets
Android 16 (API 36, Capacitor 8), which Play requires for new apps and updates since 31 August 2026.

When creating the app in Play Console:

- Package name: `in.oakcraft.dailytracker` (cannot be changed later).
- Play App Signing: choose to use your own key and upload `oakcraft-release.jks` (alias `oakcraft`), so phones that
  installed the APK directly can update from Play.
- Also needed: a privacy policy URL, the Data safety form, and a test login for Google's reviewers.
- New personal developer accounts must run a closed test with 12 testers for 14 days before production;
  organisation accounts (D-U-N-S number) skip that. For staff only, a private app through Managed Google Play is
  another option.
