# SharingUserPermissions

`ui/shell/settings/sharing/SharingUserPermissions.js`

The permission editor of one sharing user, folded out under the user's row in
[SharingUsersList](SharingUsersList.md).

- Each share flag is a select: **Inherit (on/off)** (naming what the master
  setting gives today), **Allow** or **Block**.
  `FLAG_LABELS` names them, including **Notifications** (`shareNotifications`) and **Dashboard and settings**
  (`shareDashboard`) and **Conversations** (`shareConversations`): set them to Allow for the owner's own user to
  give their phone notifications, the Dashboard and the host's own chat history while the master switches stay off.
- Chat models, image and video models and chat tools each have an "inherit the
  master settings" checkbox. Unticking it starts from what inheriting gave
  (every listed model, or the master tool list) and shows the checklist; tools
  render through [ToolGroupsView](../ToolGroupsView.md), without tools switched
  off globally.
- The image and video model list is drawn in the shared model tree's groups and order
  ([ModelTreeOptions](../../../../core/llm-server/ui/js/models/ModelTreeOptions.md)`.groups(models, FULL_NAMES)`:
  a family and line heading, `.gs-perm-group`, then each model's full one-line name and its kinds); a host that
  sends no grouping keeps its flat order. `groups` rather than `html`: these are checkboxes, and `html` emits
  `<optgroup>`, which belongs inside a select.
- **Save permissions** sends the whole set (`core.sharing.host.setUserOverrides`).

## Methods

- `new SharingUserPermissions({ container, catalog, master, user,
  visibleToolGroups, onSave, onClose })`, `render()`.
- `SharingUserPermissions.stateFrom(overrides)` and `overridesFrom(state)`
  convert between the stored [UserOverrides](../../../../core/network-sharing/host/UserOverrides.md)
  shape and the editor state (`'inherit' | 'on' | 'off'` per flag, a Set or
  null per list).
- `inheritLabel(master, flag)`, `masterTools(master)`.
