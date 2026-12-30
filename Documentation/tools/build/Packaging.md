# Packaging

How the app becomes an installer. Everything here mirrors the legacy repo's release pipeline; the only intended difference before cutover is that nothing reaches the update feed from CI.

## electron-builder config (package.json "build")

Identical to legacy except where the rebuild's layout needs it:

- `appId` `com.lumabyte.lumabrowser`, `productName` `LumaBrowser`,
  `publish` generic `https://lumabyte.com/install/` (kept for cutover; it is what
  electron-builder writes into `resources/app-update.yml`).
- `afterPack` `./scripts/after-pack.js` ([DistributableExtensionPruner](pack/DistributableExtensionPruner.md),
  then [WerHelperRenamer](pack/WerHelperRenamer.md) on Windows),
  `onNodeModuleFile` `./scripts/build-hooks.js` ([BuildHooks](BuildHooks.md)).
- `extraResources`: `cli` (bin, lib, package.json, README.md, LICENSE) to
  `resources/cli`, `ide/dist` (JetBrains plugin, VS Code vsix) to `resources/ide`,
  `dist/docs-rag` (`docs-rag.db`, the documentation knowledge base
  [DocsRagBuilder](docs-rag/DocsRagBuilder.md) writes) to `resources/docs-rag`.
  A missing source folder is skipped with a warning.
- `files`: everything except dev folders. Added for the rebuild: `!Documentation`,
  `!tools`, `!tmp`.
- `npmRebuild: false`, and `postinstall` rebuilds `better-sqlite3` only (`electron-rebuild -o`; `-w` does not
  limit it). Every native module the app loads ships prebuilt binaries. Rebuilding all of them also tried
  `cpu-features`, an optional dependency of `ssh2`, which failed `npm ci` and the packaging (2026-12-30). `files`
  leaves `cpu-features` out, since an `npm` that runs install scripts may still have built it; `ssh2` works without it.
- `asarUnpack`: legacy's list (mcp-server.js, core/shell/McpServer.js, koffi,
  @koromix, ripgrep, web-tree-sitter, tree-sitter-powershell, the MCP SDK and
  axios with its dependency chain) plus the three `core/shell/mcp-stdio/*.js` files the
  stand-alone MCP server now requires. Natives electron-builder unpacks on its
  own (better-sqlite3, @napi-rs/canvas) are kept by the afterPack repack.
  `node_modules/@lydell/**` (the terminal's node-pty) is unpacked whole: beside
  its `.node` files it starts `OpenConsole.exe` / `spawn-helper` and a worker
  script, which must be real files. Its `.pdb` debug symbols are left out of
  `files`.
  Preloads and workers are not unpacked: Electron loads them through the archive.
- Targets: win nsis + portable (no arch in the config: the host's, or the CLI's
  `--x64` / `--arm64`; CI builds both; `nsis.buildUniversalInstaller: false` so a
  single-arch build is named per arch, `LumaBrowser Setup <v>-arm64.exe`, while x64
  as the default arch keeps `LumaBrowser Setup <v>.exe`), linux AppImage + deb (no arch in the
  config either, since an arch named there beats the CLI flag: CI builds x64 and arm64, and
  electron-builder names the arm64 files `LumaBrowser-<v>-arm64.AppImage` and
  `latest-linux-arm64.yml` by itself), mac dmg + zip
  (hardened runtime, notarize, `build/entitlements.mac.plist`); NSIS includes
  `build/installer.nsh` and shows `LICENSE`.
- `appImage.executableArgs` is `[]`. electron-builder's default for the
  AppImage desktop entry is `Exec=AppRun --no-sandbox %U`, and desktop
  integration tools (Gear Lever, AppImageLauncher) copy that line into the
  launcher they write, so every start from the app menu ran without the
  Chromium sandbox. Electron runs no preload in a service worker then, which
  left every Chrome extension inert
  ([ShimBridge](../../core/chrome-extensions/bridge/ShimBridge.md)). With an
  empty list the entry is `Exec=AppRun %U`; `AppRun` still adds
  `--no-sandbox` by itself on a system without unprivileged user namespaces.
  A launcher written from an older build keeps the flag until it is written
  again.

## Plain source

The app ships as plain JavaScript inside app.asar: no bytecode compilation and
no obfuscation, for the app or for add-ons. The afterPack step only removes
`distributable: true` extensions ([DistributableExtensionPruner](pack/DistributableExtensionPruner.md));
[AsarLayoutVerifier](verify/AsarLayoutVerifier.md) checks the packed layout.

## Static files

`build/installer.nsh`, `build/entitlements.mac.plist`, `assets/icon.ico`,
`assets/tray-icon.png` (tray), `icon/icon.png` (window and installer icon),
`LICENSE`, `THIRD-PARTY-LICENSES` (both shown in Settings), `.gitattributes`
(`*.sh` LF for WSL), `.npmrc` (`legacy-peer-deps`), `.dockerignore`: copied
byte-identical from legacy.

## Commands

| Command | What |
|---|---|
| `npm run build:win` / `build:linux` / `build:mac` / `build:portable` | electron-builder per platform |
| `npm run build:extensions` | add-on zips ([AddonPackager](addons/AddonPackager.md)) |
| `npm run build:docs-rag` | the documentation knowledge base, `dist/docs-rag/docs-rag.db` ([DocsRagBuilder](docs-rag/DocsRagBuilder.md)); CI and the local build scripts run it before electron-builder |
| `npm run verify:asar -- --asar <app.asar>` | verify a real build's layout ([AsarLayoutVerifier](verify/AsarLayoutVerifier.md)) |
| `npm run verify:installer` | compile installer.nsh in both NSIS passes |
| `node scripts/bump-version.js [--to x.y.z | --current]` | one version step, an explicit version, or a read-only report ([VersionBumper](release/VersionBumper.md)) |
| `scripts\sync-prod.bat [x.y.z]` | prompt for the version to ship (writes it to the three package files), then `npm run sync:prod` |
| `scripts\build-local.bat [--ci]` | Windows installer + portable, CI's windows leg |
| `scripts\build-linux.bat [--setup] [--fast]` | AppImage + deb inside WSL |

`scripts/build-local.bat` pre-extracts electron-builder's winCodeSign archive
(its two macOS symlinks need Developer Mode otherwise). The IDE plugin steps run
with `--if-present` until the IDE port adds their npm scripts.

## CI (.github/workflows/build.yml)

Manual dispatch, or a published GitHub release. Matrix ubuntu-latest (x64) / ubuntu-24.04-arm
(arm64: native for the same reason as Windows on Arm; its `latest-linux-arm64.yml` is the manifest
electron-updater asks for on an arm64 host, so it needs no merge; both Linux legs pass `AppImage`
as the target, because no release ships the deb that `package.json` also lists) / windows-2022 (x64) /
windows-11-arm (arm64: native, so `npm ci` installs the win32-arm64 prebuilds; the installer
gets its `-arm64` suffix from `buildUniversalInstaller: false` and the portable's fixed
`artifactName` is overridden on the CLI to carry `-arm64`, so neither collides with the x64 leg's file) / macos-latest (arm64 only),
Node 24 (better-sqlite3 13, used by the docs index build, needs 22+), electron-builder cache, `npm ci`, the IDE plugins downloaded into `ide/dist`, unsigned unless
the signing secrets are set, three build attempts, then
`verify-asar.js --asar` on the leg's output and an artifact upload.

Outputs that are the same on every platform are built once, in jobs the legs wait for
(`needs`), not once per leg:

- `ide-jetbrains` (ubuntu-latest) builds the JetBrains plugin and uploads the `ide-jetbrains`
  artifact (`luma-jetbrains/`, `jetbrains.json`). The build script needs no npm packages, so
  the job runs no `npm ci`. It uses the JDK 21 preinstalled on the runner image
  (`JAVA_HOME_21_X64`) and fails with a clear error if the image has none. There is no
  `actions/setup-java`: on a runner without that JDK its `temurin` lookup calls
  api.adoptium.net, and both arm64 legs failed on 2026-12-24 while that API was offline.
- `addons` (ubuntu-latest) builds the add-on zips (`addon-extensions`, attached to the
  release) and the VS Code extension (`ide-vscode`: `luma-vscode.vsix`, `vscode.json`).

The Android apps are a build of their own that no leg waits for:

- `android` (ubuntu-latest) runs `npm run build:android`
  ([AndroidAppBuilder](../mobile/AndroidAppBuilder.md)) and uploads the `android-apk` artifact
  (the phone app `LumaBrowser-<version>.apk` and the Wear OS app
  `LumaBrowser-<version>-wear.apk`, signed with the same key). No `npm ci`; the JDK 21 and the Android SDK (platform 36,
  build-tools 36.0.0) are the ones preinstalled on the runner image. The release keystore comes
  from two repo secrets, `ANDROID_KEYSTORE` (the PKCS12 file, base64) and
  `ANDROID_KEYSTORE_PASSWORD`; the key alias `lumabrowser` is fixed in the workflow. The job
  decodes the keystore into `RUNNER_TEMP` and hands it to Gradle through the environment.
  Without the secrets a manual dispatch builds the two APKs unsigned (`-unsigned` in their
  names: a build check; Android will not install them), and a release run fails the job
  (`--require-signed`), so an unsigned APK is never attached to a release.

Each leg downloads the two `ide-*` artifacts into `ide/dist` and lists the four files
`extraResources` expects, because electron-builder skips a missing one without an error. The
docs index stays in the legs: it takes a few seconds and needs the natively built
better-sqlite3, so a job of its own would cost more than it saves. Every build runs with
`--publish never`. On a release event the build checks out the release's tag and
a `release` job downloads every artifact (the APK among them), drops the build-only `ide-*` ones, folds the Windows arm64 leg's `latest.yml`
into the x64 one ([UpdateManifestMerger](release/UpdateManifestMerger.md); electron-updater
reads one manifest per platform) and attaches the files to that release
(`gh release upload --clobber`, so a re-run replaces them). The `release` job waits for the
`android` job but runs whatever its result, as long as the legs and `addons` succeeded: a
failed APK build shows as a failed job and leaves the release without the APK, and the
installers are attached all the same. Re-running the failed job attaches the APK afterwards.

## Docker (docker/, docker-compose*.yml)

Debian + Xvfb + fluxbox + x11vnc + noVNC + supervisord running the app from
source as user `luma`, data in `/data`, REST on 3000, noVNC on 6080. Owner
decision: the Keygen license gate is gone (no `LUMA_LICENSE_KEY`, no
`validate-license.js`); `LUMA_VNC_PASSWORD` is still required.
