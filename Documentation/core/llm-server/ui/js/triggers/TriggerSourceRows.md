# TriggerSourceRows

`core/llm-server/ui/js/triggers/TriggerSourceRows.js`

The card's event-source rows: webhook URLs (primary plus "All URLs"),
watched folder and match, Page Watcher page and monitor, notification tab and
site, the waiting-for-a-sample hints, and a webhook's secret status and entry.
Plain data for [TriggerCardRows](TriggerCardRows.md); the view escapes the text.

## Methods

- `rows(trigger, state)`: rows by `kind`: `url` (`scope`, `text`, `title`,
  `copy` buttons), `more` (the folded "All URLs"), `hint`, `error`.
- `secret(trigger, state)`: the `secret*` view values (shown, set, text, the
  Enter it / Replace link, open, placeholder, Cancel and Save).
- `button(act, icon, text, extra?)`, `link(act, text, version?)`: the card's
  button and link entries.
