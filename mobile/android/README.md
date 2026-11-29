# LumaBrowser for Android

A thin client for your own LumaBrowser: the host's web chat and Dashboard in a web view, and the host's alerts as
Android notifications (a foreground service holding `/sharing/events` open). Kotlin, no runtime libraries beyond the
Kotlin standard library, no Firebase or Google Play services, no analytics.

- Using it: [Documentation/features/android-app.md](../../Documentation/features/android-app.md)
- How it is built: [Documentation/mobile/android/AndroidApp.md](../../Documentation/mobile/android/AndroidApp.md)

## Building

Needs a JDK 17 or newer (`JAVA_HOME`; Android Studio's `jbr` works) and the Android SDK named in `local.properties`
(`sdk.dir=...`, git-ignored). From this folder:

```
./gradlew testDebugUnitTest assembleDebug
```

The APK is `app/build/outputs/apk/debug/app-debug.apk`. Debug builds only; there is no release signing setup.
