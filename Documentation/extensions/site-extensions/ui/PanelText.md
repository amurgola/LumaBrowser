# PanelText

`extensions/site-extensions/ui/PanelText.js`

The short wording of the panel and the badge.

- `count(total)`: the number beside the title, empty for none.
- `status(site, running)`: "Open a site to see what runs on it.", "Nothing is changing <site>." or
  "<n> running on <site>."
- `hereLabel(site, count)`: "On <site>", empty when the site has no extensions.
- `badge(running, failing)`: "1 site extension is changing this page" or "<n> site extensions are changing this
  page", with "(1 has an error)" or "(<n> have errors)".
