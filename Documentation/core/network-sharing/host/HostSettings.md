# HostSettings

`core/network-sharing/host/HostSettings.js`

The sharing host's persisted settings over the SettingsDatabase. Reads fall
back to safe defaults; setters validate.

## Methods

- `new HostSettings(db)`.
- `readEnabled()`, `writeEnabled(enabled)`.
- `instanceId()`: the stored id, minting and storing a UUID the first time.
- `getPin()`, `hasPin()`, `setPin(pin)` (false unless 6 to 8 digits after
  trimming), `clearPin()`. Only `setPin` checks the floor: a 4 or 5 digit PIN
  stored before it rose still reads back and pairs.
- `getInstanceName()` (stored name, else `os.hostname()`, else `LumaBrowser`),
  `setInstanceName(name)` (capped at 63 characters, trimmed; empty clears).
- `getBindMode()` / `setBindMode(mode)`: `'any'` or `'lan'` (anything else).
- `getShareFlags()`: `{ shareLocalLlm, shareRemoteLlms, shareImageGen,
  shareImageEdit, shareVideoGen, shareGpus, shareAgents, shareVoice,
  shareNotifications, shareDashboard, shareConversations }`; all default true except `shareGpus`,
  `shareNotifications`, `shareDashboard` and `shareConversations`; a stored null or undefined reads as the
  default. `shareVideoGen` (key `core.sharing.shareVideoGen`) gates
  `/sharing/video/generate` and the manifest's `image.video` slot.
  `setShareFlag(flag, value)` returns false for an unknown (or inherited) name.
- `getTlsPort()` / `setTlsPort(port)` (default 3443), `getWebPort()` /
  `setWebPort(port)` (default 80): an invalid stored port reads as the default.
- `isWebEnabled()` / `setWebEnabled(enabled)` (default false).
- `getWebPublicUrl()` (non-strings read as `''`), `setWebPublicUrl(url)`:
  trims, drops trailing slashes, empty clears; anything not starting with
  `http(s)://host` fails with the legacy message.
- `getWebAllowedTools()` / `setWebAllowedTools(tools|null)` (raw; validation is in [WebToolAllowList](WebToolAllowList.md)).
- `getGloballyDisabledTools()`: the tools the host switched off for its own chat (`core.chat.disabledAgentTools`); a shared turn never gets them.
- `HostSettings.validPort(value)`: the integer 1 to 65535, else null.
- Statics: every key (`ENABLED_KEY` ... `WEB_PUBLIC_URL_KEY`),
  `SHARE_FLAGS` (`{ key, fallback }` per flag), `DEFAULT_WEB_PORT`, `DEFAULT_TLS_PORT`.

## Why

GPU lending defaults off because the llama.cpp RPC protocol is
unauthenticated. Agents default on but can be withheld, since they carry a
persona, tool grants and a private knowledge base. Notifications
(`core.sharing.shareNotifications`, the `/sharing/events` stream) and the Dashboard (`core.sharing.shareDashboard`,
the Dashboard mirror, which also writes Hub settings and runs, pauses or deletes scheduled updates on the host) default off: they carry
the host owner's own mail, chat and alerts, so they are meant to be allowed per user. Conversations
(`core.sharing.shareConversations`, the conversation mirror) defaults off for the same reason: it hands a device the
host's own chat history to read, continue and change.
