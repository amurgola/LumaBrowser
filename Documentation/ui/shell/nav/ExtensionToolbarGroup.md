# ExtensionToolbarGroup

`ui/shell/nav/ExtensionToolbarGroup.js`

The LumaBrowser extensions group in the toolbar: one button (`#extensionGroupBtn`,
the blocks icon, right after the `toolbar-button` slot) that lists every toolbar
button the extensions registered. An extension's own button shows on the bar
only while the user has pinned it. Chrome extensions are not part of it: they
keep their own buttons ([ChromeExtensionButtons](ChromeExtensionButtons.md)).

## Behaviour

- Every extension button stays in the slot as a real `button.toolbar-btn`, with
  the `hidden` attribute unless its extension id is pinned
  ([ToolbarPinStore](ToolbarPinStore.md)). Extensions that click their own
  button from code (`.toolbar-btn[data-extension-id=...]`) keep working, and so
  does the `is-open` mark of a panel toggler.
- The slot container is hidden while it shows no button, so it adds no gap to
  the toolbar. The group button is hidden while there are no extension buttons.
  The `[hidden]` rules are in `ui/shell/css/responsive.css`.
- A click on the group button opens the list in the chrome overlay through the
  shell [PopupMenu](../overlay/PopupMenu.md) (mode `context`, 260 px wide, its
  right edge on the button's); a second click closes it (a dismiss exemption on
  the [ChromeOverlayHost](../overlay/ChromeOverlayHost.md), like the gear).
  `aria-expanded` follows.
- The list: the heading "LumaBrowser extensions", one row per button in the
  order they were registered (icon, name, "Pinned" while it is on the bar), and
  a closing line that says how to pin. A row's icon is a copy of the button's
  sprite symbol, because the overlay document has no sprite; a button without
  an icon gets its initial on the favicon fallback badge. Rows carry no `title`:
  the overlay would show it as the operating system's tooltip.
- A click on a row calls `click()` on the extension's own button, so its
  handler runs exactly as from the bar.
- A right-click on a row (the menu's `secondaryMap`) or on a pinned button on
  the bar (`contextmenu` on the slot, delegated) opens the pin menu: the
  extension's name as heading and one item, "Pin to toolbar" or "Unpin from
  toolbar". It hangs under the button when that is on the bar, else under the
  group button. Choosing it toggles the pin and calls `sync()`.
- A right-click on the group button itself does nothing: the app's native menu
  has nothing to offer on a toolbar button
  ([ContextMenuTemplate](../../../core/shell/context-menu/ContextMenuTemplate.md)).

## Methods

- `new ExtensionToolbarGroup({ popupMenu, host })`.
- `install()` finds the group button and the slot and wires them. In a page
  without the group button nothing is grouped: every button stays on the bar.
- `sync()` applies the pins to the buttons in the slot. Given to
  [UISlotManager](../../../core/shell/ui/slots/UISlotManager.md) as
  `toolbarGroup`, which calls it whenever a toolbar button is added or removed.
- `show()` opens the list; `menu()` returns its `{ items, map, secondaryMap }`.
- `showPinMenu(button)`, `togglePin(extensionId)`.

Built and installed by [ShellApp](../app/ShellApp.md) (field `extensionGroup`).
