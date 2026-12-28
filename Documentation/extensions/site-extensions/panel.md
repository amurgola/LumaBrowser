# panel

`extensions/site-extensions/panel.html`

The markup of the Site Extensions panel in the right dock, bound by [PanelView](ui/PanelView.md).

- Head: the title, `#ext-sext-count` (`countText`), `#ext-sext-new` "New for this site" (disabled while the active
  tab shows no site; `res.create`), `#ext-sext-status` (`statusText`).
- `#ext-sext-stale`: the notice "This page still runs a script that was changed, switched off or deleted. Reload
  it to finish." with `#ext-sext-reload` (`res.reload`), shown while `stale`.
- `#ext-sext-empty`: the empty state, shown while `empty`.
- `#ext-sext-hereLabel` ("On <site>") over `#ext-sext-here` (the list `here`), then `#ext-sext-othersLabel`
  ("Other sites", shown while `hasOthers`) over `#ext-sext-others` (the list `others`). Both lists draw the
  `sextRow` template.

Its `<style>` block holds what only this panel needs: the notice's layout, the badges' box, a description line in
the text font, and `.sext-code` (the code blocks: mono, wrapped, scrolling past 220 px, selectable).
