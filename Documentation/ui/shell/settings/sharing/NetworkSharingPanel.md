# NetworkSharingPanel

`ui/shell/settings/sharing/NetworkSharingPanel.js`

Network Sharing host settings (enable, name, PIN, bind mode, share flags, web backend) composing the firewall, web tools, tokens, users ([SharingUsersList](SharingUsersList.md)) and peers parts; reloads on open (and makes the users list read the permission catalog afresh) and warms mDNS discovery.

## Methods

- `install()`, `loadHost()`, `applyHostConfig(cfg)`.
- `SHARE_FLAGS` (flag name -> checkbox id, including `shareVideoGen` -> `gsShareVideoGen`, `shareNotifications` -> `gsShareNotifications` and `shareDashboard` -> `gsShareDashboard` and `shareConversations` -> `gsShareConversations`, all off by default and meant to be allowed per user), `summary(cfg)`, `webHint(cfg)`, `tlsHint(cfg)` (static; the "Encrypted listener" row: its port and certificate
  SHA-256, which a phone or another LumaBrowser pinned, so a user can compare them).

## Globals

Reads `window.sharingAPI`.
