# LumaBrowser for Android

Thin clients for your own LumaBrowser, in three Gradle modules:

- `app`: the phone app. The host's web chat and Dashboard in a web view, and the host's alerts as Android
  notifications (a foreground service holding `/sharing/events` open).
- `wear`: the Wear OS app. A voice conversation with the host from a watch, and its recent chats.
- `shared`: what both use to reach the host (address, calls, pinned TLS, stored sign-in).

Kotlin, no Firebase, no analytics. The only library from Google Play services is the Wearable Data Layer client,
which carries the sign-in from the phone app to the watch app.

- Using them: [Documentation/features/android-app.md](../../Documentation/features/android-app.md)
- How they are built: [Documentation/mobile/android/AndroidApp.md](../../Documentation/mobile/android/AndroidApp.md)
  and [Documentation/mobile/android/WearApp.md](../../Documentation/mobile/android/WearApp.md)

## Building

Needs a JDK 17 or newer (`JAVA_HOME`; Android Studio's `jbr` works) and the Android SDK named in `local.properties`
(`sdk.dir=...`, git-ignored) or `ANDROID_HOME`.

Debug build, from this folder:

```
./gradlew testDebugUnitTest assembleDebug
```

The APKs are `app/build/outputs/apk/debug/app-debug.apk` and `wear/build/outputs/apk/debug/wear-debug.apk` (both
with the application id `com.lumabyte.luma.mobile.debug`).

Release build, from the repo root:

```
npm run build:android
```

The APKs are `dist/LumaBrowser-<version>.apk` (phone) and `dist/LumaBrowser-<version>-wear.apk` (watch), both with
the application id `com.lumabyte.luma.mobile` and versioned like the desktop app. They are signed when the environment
names the release keystore:

```
LUMA_ANDROID_KEYSTORE=/path/to/keystore.p12
LUMA_ANDROID_KEYSTORE_PASSWORD=...
LUMA_ANDROID_KEY_ALIAS=lumabrowser
```

Without them the APKs are unsigned (`-unsigned` in their names) and Android will not install them. The keystore is
not in this repo. Android only installs an update signed with the key of the installed app, so every release uses the
same one, and the phone app can only hand its sign-in to a watch app signed with that same key. The GitHub workflow
builds and signs both APKs for each release.
