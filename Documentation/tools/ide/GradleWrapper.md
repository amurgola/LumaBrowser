# GradleWrapper

`tools/ide/GradleWrapper.js`

Runs a project's Gradle wrapper and waits for it. POSIX goes through `sh`, so a `gradlew` checked in without its
exec bit (git mode 100644) still runs; Windows runs `gradlew.bat` through the shell. Used by the JetBrains plugin
build ([JetBrainsPluginBuilder](JetBrainsPluginBuilder.md)) and the Android app build
([AndroidAppBuilder](../mobile/AndroidAppBuilder.md)).

## Methods

- `GradleWrapper.run(projectDir, args, { env, platform, spawn })`: the `spawnSync` result (`{ status, error }`).
  Output goes to the caller's terminal. `spawn` is a seam for tests.
