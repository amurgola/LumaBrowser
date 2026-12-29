# AndroidAppBuilder

`tools/mobile/AndroidAppBuilder.js`

Builds `mobile/android` into `dist/LumaBrowser-<version>.apk`: a release build of the Android app
([AndroidApp](../../mobile/android/AndroidApp.md)) that carries the desktop app's version. Thin entry:
`scripts/build-android.js` (`npm run build:android`).

## What a build does

1. Reads the version from `package.json` and derives the versionCode
   ([AndroidVersionCode](AndroidVersionCode.md)). A version with no code stops the build.
2. Decides the signing state: signed when the environment variable `LUMA_ANDROID_KEYSTORE` names a keystore,
   else unsigned. With `--require-signed` an unsigned build stops here with exit 1, before Gradle runs.
3. Picks a JDK ([JavaHomeFinder](../ide/JavaHomeFinder.md): `JAVA_HOME`, an installed JetBrains IDE's runtime,
   `java` on PATH). The Android SDK is Gradle's business: `local.properties` or `ANDROID_HOME`.
4. Runs `gradlew testDebugUnitTest assembleRelease -PlumaVersionName=<version> -PlumaVersionCode=<code>`
   through [GradleWrapper](../ide/GradleWrapper.md). The Android Gradle plugin has unit tests for the debug variant
   only, so that is the test task.
5. Copies Gradle's `app-release.apk` (signed) or `app-release-unsigned.apk` to `dist/LumaBrowser-<version>.apk` or
   `dist/LumaBrowser-<version>-unsigned.apk`.

## Signing

The keystore never appears on the command line. `app/build.gradle.kts` reads three environment variables:

| Variable | Holds |
|---|---|
| `LUMA_ANDROID_KEYSTORE` | path of the PKCS12 keystore; unset or blank means unsigned |
| `LUMA_ANDROID_KEYSTORE_PASSWORD` | the keystore's password (a PKCS12 key shares it) |
| `LUMA_ANDROID_KEY_ALIAS` | the key's alias in the keystore |

Android installs an update only when it is signed with the key of the installed app, so every release has to use
the same keystore. An unsigned APK cannot be installed at all; it only proves the build.

## Methods

- `new AndroidAppBuilder(root, { env, platform, log, error, gradle })`; `execute(args)` (exit code; flag
  `--require-signed`). `gradle` is a seam for tests with `GradleWrapper.run`'s shape.
