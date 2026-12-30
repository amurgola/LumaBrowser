# MoonlightExtension

`extensions/moonlight/MoonlightExtension.js`

Main-process side of the Moonlight extension: other computers of the user, shown live in a browser tab, used by the user from there and driven by agent tools.

## What the add-on does

A computer that runs Sunshine or Apollo (a "host": both are game-streaming programs that speak the Moonlight protocol) can be opened in an ordinary browser tab. The picture comes through a relay, a small separate program (moonlight-web-stream) that the add-on installs and runs on this computer. Chat and MCP clients can see and use the same screen with the `moonlight_*` tools.

## Methods

- `new MoonlightExtension({ createRelay })`: a test seam.
- `activate(context)`: builds the services below over the stored settings, registers [MoonlightIpcHandlers](MoonlightIpcHandlers.md), has every relay start reconnect the stream tabs, and starts an installed relay when `autoStart` is on, without waiting for it. Returns the API other extensions may use: `{ relay, hosts, tabs }`.
- `deactivate()`: stops the relay, waiting at most `SHUTDOWN_WAIT_MS` (3 s).
- `toolCalls()`: what `mcp-tools.js` calls into.

## How it fits together

- **Relay:** [Relay](relay/Relay.md) installs, starts, signs in to and stops the program. Under it, [RelayRelease](relay/RelayRelease.md) names the pinned version, [RelayInstaller](relay/RelayInstaller.md) downloads and checks it, [RelayProcess](relay/RelayProcess.md) runs it and [RelayClient](relay/RelayClient.md) calls its web API.
- **Hosts:** [HostDirectory](hosts/HostDirectory.md) owns the list of computers, their state and their apps; [Pairings](hosts/Pairings.md) owns the pairings under way.
- **Tabs:** [StreamTabs](tabs/StreamTabs.md) opens, finds and signs in the tabs; [StreamPage](tabs/StreamPage.md) waits for the picture, takes screenshots and sends input, through the functions in [StreamPageScripts](tabs/StreamPageScripts.md).
- **Tools:** [MoonlightToolSet](tools/MoonlightToolSet.md) describes the nine `moonlight_*` tools and [MoonlightToolCalls](tools/MoonlightToolCalls.md) answers them.
- **Settings tab:** [MoonlightSettingsTab](ui/settings/MoonlightSettingsTab.md) draws it, [MoonlightControl](MoonlightControl.md) does the work behind it, and [MoonlightSettings](settings/MoonlightSettings.md) stores the choices.

The manifest is `distributable: true`, so the add-on ships as its own zip. Its requires of core by relative path resolve from the installed copy too ([AddonModuleResolver](../../core/shell/extensions/AddonModuleResolver.md)).

## Design decisions

- **The relay is downloaded at the user's request, pinned to one version with a sha256 per platform.** The tools call into its stream page's own `app` object, so an unpinned update could break them. The checksum means a changed download is refused.
- **The relay listens on 127.0.0.1 only, and its "default user" (no sign-in) mode is never switched on.** With that mode, any web page could open a WebSocket to the relay and drive a paired computer. Instead each tab gets the relay's own session cookie, set `SameSite=Strict`, which another site cannot send. Two limits remain. The relay marks the cookie HTTP-only when it hands it out, but the copy the add-on sets in a tab is written by script, so it does not carry that mark. And a page served from another port of 127.0.0.1 counts as the same site, so a local server that shows someone else's content in the same browser profile could use the session; a page on the web cannot.
- **Stream tabs use the relay's WebSocket transport** (`dataTransport=websocket`). It is one TCP connection to a relay on the same computer, with nothing to negotiate, and the relay asks the host for plain H.264 that the browser's decoder plays.
- **The tab is an ordinary tab on the relay's stream page, found again by its address.** So it can be a kept tab and comes back after a restart. The relay forgets its sessions when it stops, so after every relay start the add-on signs the stream tabs in again and reloads them.
- **Tools act through the stream page, not through generic browser clicks.** Coordinates are the stream's own pixels whatever the size of the tab, and a screenshot is the video frame itself.
- **A click holds the button briefly and waits for the pointer to arrive.** A press and release in the same instant was not taken as a click by the Windows shell (seen live).
- **A stream that connects but stays blank is started again.** Sunshine reads a client's first video and audio pings into one shared address, so when the two arrive together it can send the picture to the relay's audio port for the whole stream. Restarting fixes the picture. The same fault can instead send the host's sound to the wrong port while the picture works; the add-on does not detect that.
- **The tools are host-only and form one tool group.** They are never offered to a turn run for someone else ([HostOnlyTools](../../core/llm-server/chat/router/HostOnlyTools.md)), and chat loads them together (`ext.moonlight` in [MergedSourceTable](../../core/llm-server/chat/tool-groups/MergedSourceTable.md)).

## What was verified live

On 2026-12-30, on Linux with relay 3.1.1, against Sunshine v2026.914 with software encoding on a Windows 11 virtual machine:

- The e2e suite `npm run test:e2e -- moonlight-hosts`: install, add, PIN pairing, list, open, screenshot, key, click, scroll, type, close.
- The settings tab's Install, Add, Pair and Open buttons in the real app.
- A stream tab coming back signed in and streaming after an app restart.
- Ten opens in a row ending with a picture, while two of them came up blank and were restarted.
- A click landing on the pixel read off the screenshot, on a host whose 4:3 screen is letterboxed in a 16:9 stream.
- Typed text arriving exactly (checked from a file on the host), and `win+r` and `alt+f4`.

## Not verified

- The Windows and macOS builds of the relay (only the Linux x64 musl build was run), and the add-on installed into a packaged app from its zip.
- A host with a hardware encoder or a real game, sound, Apollo, Wake-on-LAN, and pictures larger than 1920x1080.
- A kept tab across a restart (a session-restored tab was).
- The tools through a chat turn with a model.
