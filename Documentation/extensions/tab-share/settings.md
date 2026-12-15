# settings.html (tab-share)

`extensions/tab-share/settings.html`

The Tab Share settings page fragment the shell mounts for
`manifest.settings.htmlFile`: how it works, the availability callout
(`#ext-ts-availability`), the shared-tab list (`#ext-ts-list`, `#ext-ts-stopAll`),
the streaming controls (`#ext-ts-rtcEnabled`, `#ext-ts-turnEnabled`,
`#ext-ts-turnPort`, `#ext-ts-turnHost` and their status lines) and "Good to
know". [TabShareSettingsPage](ui/TabShareSettingsPage.md) binds it in place as
a ResonantView: its elements carry the `res-*` bindings (`availabilityText`,
`hasShares`, the `shares` list drawn with the `tsShare` row and `tsNoShares`
empty text, `rtcEnabled`, `turnEnabled`, `turnPort`, `turnHost`, `turnOff`,
`rtcStatusText`, `turnStatusText`) and handlers (`stopAll`, `saveRtc`,
`saveTurn`, `saveTurnPort`, `saveTurnHost`).
