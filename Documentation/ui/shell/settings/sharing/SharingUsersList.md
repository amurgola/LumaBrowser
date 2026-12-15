# SharingUsersList

`ui/shell/settings/sharing/SharingUsersList.js`

The **Users** fold of Settings > Sharing (host): add a person or group, copy
their login link, issue a new key, remove them, and open their permission
editor ([SharingUserPermissions](SharingUserPermissions.md)).

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over the fold body `#gsShareUsersBody` in `index.html`:

- `newUser` (`{ name, kind }`) is bound two-way to the name box and the kind select; Add user is `res-onclick="res.addUser"`, Enter in the box `res-onkeydown="res.addOnEnter"`.
- `notice` (`{ kind: 'none' | 'text' | 'link', text, title, url, copyLabel }`) draws either the one-line notice or the login link card with its Copy button, both written in `index.html`.
- `users` is drawn in `#gsShareUsers` from the view's `userRow` template (name and kind, the details line, the four buttons made with `SettingsListTemplates.button`) and the `gs-list-empty` line. The open user's row carries its editor in a nested `editors` list of zero or one, drawn from the editor's templates, which the view registers; the editor's handlers are routed to the open editor.
- Copy link and the notice's Copy say "Copied!" on their own button for a moment, through the row's or notice's data.

## Methods

- `new SharingUsersList({ sharingApi, reload, visibleToolGroups })`.
- `install()`, `render(cfg)` (async; reads `cfg.users`, keeps `cfg` as the master
  settings the editor shows as Inherit, and draws an open editor again from the saved overrides), `forgetCatalog()` (Settings reopened).
- `SharingUsersList.countText(users)`, `overridesText(overrides)`, `detailsText(user)`.

## Behaviour

- Each row has two lines beside its buttons: the name and kind, then what the user overrides, what they used and
  when. One line of columns squeezed the name under its neighbours in a narrow Settings pane (2026-11-25).
- **Add user** shows the new login link once in a notice with a Copy button.
- **Copy link** copies `<web base URL>/?apiKey=<key>` (`core.sharing.host.userLoginLink`).
- **New key** (confirmed) replaces the key; the old key and link stop working.
- **Remove** (confirmed) deletes the user and its usage.
- **Permissions** folds the editor out under the row (again folds it); one editor is open at a time. It reads the permission
  catalog (`core.sharing.host.permissionCatalog`) once per Settings session.
