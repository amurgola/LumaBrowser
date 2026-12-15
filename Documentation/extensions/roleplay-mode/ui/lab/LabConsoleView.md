# LabConsoleView

`extensions/roleplay-mode/ui/lab/LabConsoleView.js`

The Roleplay Lab's production console: the base and edit models, the Fast / Balanced / Quality profile rail, the chosen profile's recipe chips, the run switches and relighting (mode and strength). Mounted on the Lab's `.rpl-console` section by [RoleplayLab](RoleplayLab.md); every choice is written to the [LabSettings](LabSettings.md) it is given.

## Members

- `new LabConsoleView(settings, onProfileChange)`, `mount(host)`, `refresh()` (shows the settings as they are now), `settled()`.
- Markup: `.rpl-console-head` (title, copy, the models `.rpl-chip`), `.rpl-profile-rail` of `button.rpl-profile` (`active` on the chosen one), `.rpl-recipe` chips, `.rpl-switches` holding the switch list (`.rpl-switch-list`, `display: contents`), the Relighting select and the Relight strength input (off unless relighting).
- A profile click calls `onProfileChange()` so the Lab redraws the dimension matrix; a strength edit is clamped and redraws the recipe.
- `MARKUP`, `PROFILE`, `CHIP`, `SWITCH`, `PROFILE_TEXT`.
