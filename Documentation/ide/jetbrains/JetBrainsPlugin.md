# JetBrains plugin

`ide/jetbrains/` (Kotlin, Gradle 9.2.1, Kotlin 2.4.20, IntelliJ Platform Gradle Plugin 2.18.1, sinceBuild 243, JVM 21)

A thin Kotlin shell around the app's terminal bridge
([TerminalBridge](../../extensions/code-mode/terminal/TerminalBridge.md)): the IDE side owns the socket, the editor,
files and notifications; a JCEF page renders the conversation. The page is the shared
[ide/webview](../webview/ui/LumaPage.md), written into `src/main/resources/webview` at build time by
[JetBrainsPluginBuilder](../../tools/ide/JetBrainsPluginBuilder.md); `LumaWebView.kt` inlines `luma.css`,
`shared/tool-grammar.js` and the bundled `app.js` into `index.html`'s placeholders and loads it from a string.
The wire protocol (hello with `origin: 'ide'`, prompt with context, commit-message, frames) is identical to the
VS Code extension's [LumaSession](../vscode/src/LumaSession.md).

## Packages

| Package | Classes |
|---|---|
| `bridge` | `Handshake` (cli.json), `AppLauncher`, `BridgeClient` (JDK WebSocket, HTTP/1.1), `LumaSession` |
| `ui` | `LumaToolWindowFactory`, `LumaWebView` (JCEF host, cursor mapping), `LumaDevStartup` (LUMA_DEV_* hooks) |
| `ide` | `EditorContext`, `FileSync`, `LumaNotifications`, `LumaStatusBarWidgetFactory` |
| `actions` | `Actions.kt` (editor, project view and tool window actions) |
| `vcs` | `GenerateCommitMessageAction`, `CommitDiff`, `UnifiedHunks` (optional `luma-vcs.xml`) |
| `settings` | `LumaSettings`, `LumaConfigurable` |
| `theme` | `IdeTheme` (--ide-* tokens) |

## Build

`npm run build:jetbrains` (needs a JDK: JAVA_HOME or an installed IDE's `jbr`). Output `ide/dist/luma-jetbrains` plus `jetbrains.json`; `build/`, `.gradle/`, `.intellijPlatform/`, `.kotlin/` and `src/main/resources/webview` are build output.

## Commit message diff

`CommitDiff` turns the ticked changes into one unified diff with the platform's line comparison; `UnifiedHunks`
renders the hunks. The platform counts the empty line after a file's final newline as a line, so its fragments can
end one past the text's real lines; `UnifiedHunks` clamps them first. Before 2026-12-05 a change at the end of a file
(a final newline added or removed, or lines appended there) threw "Index N out of bounds for length N" and no message
was drafted. A change that only adds or removes the final newline is listed as such, with no hunk.

With `LUMA_IDE_HOME` set (the builder picks the first installed IDE when it is unset) Gradle compiles against that IDE
instead of downloading the 2024.3 SDK. 2026.x IDEs moved two APIs the plugin uses out of the platform jars into
bundled plugins, so `build.gradle.kts` adds them when their folders exist: `plugins/jcef-plugin`
(`com.intellij.modules.jcef`, the tool window's browser) and, since 2026.3, `plugins/platform-vcs-plugin`
(`com.intellij.platform.vcs`, the commit-message action) plus the product module `intellij.platform.vcs.core`
(`lib/intellij.platform.vcs.core.jar`, where `Change` and `ContentRevision` live; it is not on the core plugin's
class path). Without those a local 2026.3 build fails with unresolved `Change` / `VcsDataKeys` / `CommitMessageUi`
in `vcs/`.
