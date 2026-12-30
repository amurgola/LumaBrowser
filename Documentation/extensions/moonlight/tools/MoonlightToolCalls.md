# MoonlightToolCalls

`extensions/moonlight/tools/MoonlightToolCalls.js`

Answers the `moonlight_*` tool calls ([MoonlightToolSet](MoonlightToolSet.md)): picks the host a call means, opens or finds its tab, runs the action on the stream page and builds the reply.

## Methods

- `new MoonlightToolCalls({ hosts, tabs, page, settings })`: [HostDirectory](../hosts/HostDirectory.md), [StreamTabs](../tabs/StreamTabs.md), [StreamPage](../tabs/StreamPage.md), [MoonlightSettings](../settings/MoonlightSettings.md).
- `handle(toolName, args)` -> a [ToolReply](ToolReply.md) envelope. It never throws: a failure is an error reply. Every tool is refused with `ACCESS_OFF` while the user has "Let AI use remote computers" switched off.

## Replies

- `moonlight_list_hosts`: `{ hosts: [{ id, name, paired, state, apps, open }] }` (the id tells two hosts with one name apart), after every host has answered.
- `moonlight_open`: `{ host, app, tabId, width, height }`, once the picture shows. The tab opens in the background unless `show` is true. A host that is not paired or is offline is an error that says what to do.
- `moonlight_screenshot`: the PNG and a caption with its size.
- `moonlight_click` `{ clicked: [x, y] }`, `moonlight_scroll` `{ scrolled }`, `moonlight_type` `{ typed: true }`, `moonlight_press_key` `{ pressed }`. These say that the input was sent, not what it did: only another screenshot shows that.
- `moonlight_close`: `{ closed, quit }`. With `quit` the app the host started for the stream is ended too. The host must be open.
- `moonlight_wake`: `{ woke }`, once the wake-up signal is sent.

A tool that acts on a screen needs the host to be open already; the error names `moonlight_open`.
