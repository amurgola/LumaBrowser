# Files page files

`ui/files/files.html`, `ui/files/files.css`, `ui/files/files.js`, `ui/files/files-icon.svg`

Served at `luma://files/` by [FilesPage](../../core/files/FilesPage.md). The gear menu's Files, Ctrl+Shift+E, the search
palette's Files and a path typed in the address bar open it.

- **HTML.** A strict CSP (own scripts, own styles, nothing inline; pictures from the page or a `data:` address), the
  places and drives on the left, the bar (up, the steps of the path, the search box, New folder, hidden files), the
  column names, the list and the status line in the middle, the details of the picked entry on the right, the
  right-click menu and the notice. It also holds the icon sprite the page draws with `<use>`: by kind of file
  (`fx-kind-*`), by place (`fx-place-*`) and by action (`fx-act-*`).
- **CSS.** The page's own layout only. Colours, type, spacing and motion are the app's tokens
  (`/llm-ui/css/tokens.css`), and the buttons, menu and toast are the shared components
  (`/llm-ui/css/luma-components.css`); see the [design system](../DesignSystem.md). A window 1000px wide or less shows
  no details; at 680px or less the places go too.
- **Script.** The page loads the shared `resonant.js` from `/llm-ui/` of its own host
  ([SharedUiRoute](../../core/browser/SharedUiRoute.md)), then the module entry, which starts a
  [FilesView](FilesView.md) on the document with `window.lumaFiles` and the tab's [FilesAddress](FilesAddress.md).
- **Icon.** The tab's favicon.

The page's classes: [FilesView](FilesView.md), [FileRowView](FileRowView.md), [FileDetails](FileDetails.md),
[FileText](FileText.md), [FileSort](FileSort.md), [FileCrumbs](FileCrumbs.md), [FileKeys](FileKeys.md),
[FilesAddress](FilesAddress.md), [FilesMenu](FilesMenu.md). They are plain ES modules loaded from the page's folder with
no build step; besides files inside `ui/files` they import the shared UI modules as `/llm-ui/js/...`.
