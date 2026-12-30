# ChromePlatform

`core/browser/identity/ChromePlatform.js`

The operating-system part of the Chrome identity, as real Chrome reports it on
the OS the app runs on.

## Methods

- `ChromePlatform.forHost(platform = process.platform)`: `{ userAgentToken,
  hintName }` for the host:
  - `win32`: `Windows NT 10.0; Win64; x64` / `Windows` (`ChromePlatform.WINDOWS`)
  - `darwin`: `Macintosh; Intel Mac OS X 10_15_7` / `macOS` (`ChromePlatform.MACOS`)
  - anything else: `X11; Linux x86_64` / `Linux` (`ChromePlatform.LINUX`)

  `userAgentToken` goes in the User-Agent string, `hintName` in
  `Sec-CH-UA-Platform` and `userAgentData.platform`. Chrome's reduced
  User-Agent freezes one token per OS, whatever the OS version or CPU.
- `ChromePlatform.version(platform = process.platform, systemVersion =
  process.getSystemVersion())`: the `sec-ch-ua-platform-version` value. Windows:
  [WindowsPlatformVersion](WindowsPlatformVersion.md)`.detect()`. macOS:
  `macVersion(systemVersion)`. Linux: `''`, which is what the engine itself
  reports there (measured on Chromium 156 under Electron 45.8.2).
- `ChromePlatform.prefetchVersion(platform = process.platform)`: starts the
  Windows registry read in the background (`WindowsPlatformVersion.prefetch`);
  resolves at once on other hosts.
- `ChromePlatform.macVersion(systemVersion)`: the macOS version in the three
  parts Chrome reports (`'15.1'` -> `'15.1.0'`, a fourth part is dropped); `''`
  when it cannot be read. Outside Electron (unit tests) there is no
  `process.getSystemVersion`, so the default input is `''`.

`navigator.platform` is not here: [ChromeIdentity](../ChromeIdentity.md) leaves
it to the engine.

## Why

Until 2026-12-29 the app claimed Chrome on Windows on every host. On Linux that
claim cannot be kept up: a Web Worker's `navigator.platform` still said
`Linux x86_64` (the DevTools override reaches pages, not workers) and the WebGL
renderer string named OpenGL where Windows Chrome names Direct3D. Cloudflare
Turnstile's automatic check on the Civitai sign-in page failed with error
`600010` because of it: on a Linux host the same build failed with the Windows
claim (2 of 2 loads) and passed with the Linux one (3 of 3, plus the whole app
once). Naming the host's own OS leaves nothing to contradict.

The macOS values are Chrome's published ones and have unit tests, but had not
been run on a Mac when this was written.
