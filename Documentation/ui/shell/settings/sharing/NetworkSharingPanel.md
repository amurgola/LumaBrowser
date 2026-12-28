# NetworkSharingPanel

`ui/shell/settings/sharing/NetworkSharingPanel.js`

Network Sharing host settings (enable, name, PIN, bind mode, usage records, share flags, web backend) composing the firewall, web tools, tokens, users ([SharingUsersList](SharingUsersList.md)) and peers parts; reloads on open (and makes the users list read the permission catalog afresh) and warms mDNS discovery.

The host settings are bound in `index.html` by one [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) per pane (`HOSTS`: `#gsShareHead` (the summary), `#gsShareEnableRow`, `#gsShareHostRows` (name, PIN, web backend, port, encrypted listener, public URL), `#gsShareCallersRow` (bind mode radios), `#gsShareUsageRow` (usage records radios) and `#gsShareFlagsRow` (what to share)), because the tools, paired clients and users folds between them are views of their own and a view's host never holds another view's markup. Each pane's view holds the same `share` object (`shareFrom(cfg)`) and the same handlers; the controls are bound two-way (`res="share.<name>"`), so a handler reads the value from its own pane and the panel copies it to the others. A field the user is typing in (`TYPED`) keeps what they typed when a config arrives. The faded look of `#gsShareHostBody` while sharing is off is a CSS rule in `ui/shell/css/settings-content.css` (`.gs-body:has(#gsShareEnabled:not(:checked)) #gsShareHostBody`): that element spans the other views' folds, so no view can hold it, and the rule follows the switch itself.

## Methods

- `install()`, `loadHost()`, `applyHostConfig(cfg)`.
- `SHARE_FLAGS` (flag name -> checkbox id, including `shareVideoGen` -> `gsShareVideoGen`, `shareNotifications` -> `gsShareNotifications` and `shareDashboard` -> `gsShareDashboard` and `shareConversations` -> `gsShareConversations`, all off by default and meant to be allowed per user; each flag is also the name of its change handler), `summary(cfg)`, `webHint(cfg)`, `tlsHint(cfg)` (static; the "Encrypted listener" row: its port and certificate
  SHA-256, which a phone or another LumaBrowser pinned, so a user can compare them), `shareFrom(cfg)` (static; the values the panes show, `usageLevel` among them: `counts` when the config does not say).

## Usage records

The three `gsShareUsageLevel` radios choose how much the host keeps about what callers use ([UsageLevel](../../../../core/shared/auth/UsageLevel.md)): `counts` (totals for each caller), `models` (also tokens for each model) or `verbose` (also each sign-in and request, in the activity log). Their handler `setUsageLevel` saves through `sharingAPI.setUsageLevel(level)`. The bind mode and usage radios share `_saveChoice(radio, save)`: only the radio that became checked saves, and it is marked saved or shows the error.

## Globals

Reads `window.sharingAPI`.
