# LumaBrowser for Android

A thin client for your own LumaBrowser: the host's web chat and Dashboard in a web view, and the host's alerts as
Android notifications (a foreground service holding `/sharing/events` open). Kotlin, no runtime libraries beyond the
Kotlin standard library, no Firebase or Google Play services, no analytics.

- Using it: [Documentation/features/android-app.md](../../Documentation/features/android-app.md)
- How it is built: [Documentation/mobile/android/AndroidApp.md](../../Documentation/mobile/android/AndroidApp.md)

## Building

Needs a JDK 17 or newer (`JAVA_HOME`; Android Studio's `jbr` works) and the Android SDK named in `local.properties`
(`sdk.dir=...`, git-ignored) or `ANDROID_HOME`.

Debug build, from this folder:

```
./gradlew testDebugUnitTest assembleDebug
```

The APK is `app/build/outputs/apk/debug/app-debug.apk` (application id `com.lumabyte.luma.mobile.debug`).

Release build, from the repo root:

```
npm run build:android
```

The APK is `dist/LumaBrowser-<version>.apk` (application id `com.lumabyte.luma.mobile`), versioned like the desktop
app. It is signed when the environment names the release keystore:

```
LUMA_ANDROID_KEYSTORE=/path/to/keystore.p12
LUMA_ANDROID_KEYSTORE_PASSWORD=...
LUMA_ANDROID_KEY_ALIAS=lumabrowser
```

Without them the APK is unsigned (`-unsigned` in its name) and Android will not install it. The keystore is not in
this repo. Android only installs an update signed with the key of the installed app, so every release uses the same
one. The GitHub workflow builds and signs the APK for each release.
