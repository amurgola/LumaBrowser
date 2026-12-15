# LabDimensionsView

`extensions/roleplay-mode/ui/lab/LabDimensionsView.js`

The Roleplay Lab's dimension matrix: a width and a height for each image type of the run, each marked (`changed`) while it differs from the chosen profile's default. Mounted on the Lab's `.rpl-res` box by [RoleplayLab](RoleplayLab.md); edits are written to the [LabSettings](LabSettings.md) it is given (rounded; one below 64 goes back to the default).

## Members

- `new LabDimensionsView(settings)`, `mount(host)`, `refresh()` (after the scenario loaded or a profile was chosen; the inputs are kept), `settled()`.
- Markup: the "Dimensions" title, then `.rpl-res-list` (`display: contents`) of `.rpl-res-grp` (label, width × height inputs titled "<Type> width", hint).
- `MARKUP`, `TYPE`, `INPUT`.
