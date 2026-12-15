# LabTextView

`extensions/roleplay-mode/ui/lab/LabTextView.js`

The Roleplay Lab's text run: each scripted turn as it comes (what the user said, what the narrator answered), then the scores of the run: consistency, prose, the judge, the report folder, every check and each cast pair's voice and dialogue overlap. Mounted on the Lab's `.rpl-text` section by [RoleplayLab](RoleplayLab.md).

## Members

- `new LabTextView()`, `mount(host)`, `clear()`, `addTurn({ turn, user, assistant })` (the new `.rpl-text-turn` is scrolled into view), `showResult({ probe, prose, judge, cast, outDir })`, `settled()`.
- Markup: `.rpl-text-turns` (`display: contents`) of `article.rpl-text-turn`, then `section.rpl-text-scores` ("Scores", the score lines by kind: plain, `judge` with its notes in `em`, `report` with the folder in `code`; `ul.rpl-text-checks` with `li.ok` / `li.bad` and a `.rpl-check-detail`; the voice pairs list, hidden when there are none).
