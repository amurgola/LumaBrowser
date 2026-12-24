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
| `bridge` | `Handshake` (cli.json), `AppLauncher`, `BridgeClient` (JDK WebSocket, HTTP/1.1), `LumaSession`, `EditorRequestBook` (the plugin's own editor calls in flight) |
| `completion` | `LumaInlineCompletionProvider`, `CodeAtCaret` (the code cut around the caret), `CodeSuggestionCall` (payload and reply) |
| `ui` | `LumaToolWindowFactory`, `LumaWebView` (JCEF host, cursor mapping), `LumaDevStartup` (LUMA_DEV_* hooks) |
| `ide` | `EditorContext`, `FileSync`, `LumaNotifications`, `LumaStatusBarWidgetFactory` |
| `actions` | `Actions.kt` (editor, project view and tool window actions) |
| `vcs` | `GenerateCommitMessageAction`, `CommitDiff`, `UnifiedHunks` (optional `luma-vcs.xml`) |
| `settings` | `LumaSettings`, `LumaConfigurable` |
| `theme` | `IdeTheme` (--ide-* tokens) |

## Build

`npm run build:jetbrains` (needs a JDK: JAVA_HOME or an installed IDE's `jbr`). Output `ide/dist/luma-jetbrains` plus `jetbrains.json`; `build/`, `.gradle/`, `.intellijPlatform/`, `.kotlin/` and `src/main/resources/webview` are build output.

The plugin runs on the Kotlin library its IDE ships (2.0 on 2024.3), so `build.gradle.kts` holds `apiVersion` at 2.0:
Kotlin 2.4 otherwise makes suspend functions call `SpillingKt`, which only library 2.2 and later has. `jvmDefault` is
`NO_COMPATIBILITY`, so a class that implements a platform interface carries no copies of its default methods, which
would name types an older IDE may not have.

## Model name and page passthrough

`LumaSession` takes `model` and `modelLabel` (the name LumaBrowser shows) from `ready` and from the `model` frame, and
hands both to the page in `stateJson()`. The status bar and the agent popup show the label, or the ref when there is
none. An app without `modelLabel` predates the model list and the editor calls: `LumaSession.canAsk` is then false and
it is sent none of those frames.

The page's `{ type: "bridge", payload: { type, payload } }` is relayed to the app for the types in
`LumaWebView.PAGE_FRAMES` (`list-models`, `set-model`, `editor-request`, `editor-cancel`) while `canAsk` holds;
anything else is ignored. Answers reach the page as every frame does, except an `editor-response` whose `requestId`
starts with `ide-`: that one answers the plugin itself. Messages to the page keep their JSON nulls, so a value that went
away (the agent, the model name) replaces the one the page had.

## Inline code completion

`LumaInlineCompletionProvider` (extension point `com.intellij.inline.completion.provider`) shows gray text at the caret
from the app's editor service, 350 ms after the typing pauses. It sends `editor-request` for `tools/suggestion` with up
to 8000 characters before and 3000 after the caret, the project-relative path and the language id; a cancelled
completion sends `editor-cancel`. The app decides where nothing is suggested. The setting is `suggestCode` (Settings >
Tools > LumaBrowser > Editor, on by default).

- The platform asks only the first provider whose `isEnabled` is true, so it is true only for typing or the IDE's own
  "call inline completion" action, with the setting on and `canAsk` true.
- An OFFLINE session makes one connect attempt that does not start the app. When it fails the session is in ERROR and
  typing does not try again; opening the Luma panel (which connects from ERROR too) or Reconnect does.

Unverified: it has been compiled against PhpStorm 2026.3 (263.8311.189) and unit tested, not run in a live IDE, and not
compiled or run against 2024.3.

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
