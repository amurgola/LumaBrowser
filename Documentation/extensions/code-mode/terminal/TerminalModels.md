# TerminalModels

`extensions/code-mode/terminal/TerminalModels.js`

The chat models as a terminal or IDE client sees them: the router's list without the resident helper, each with the
name the app shows for it, so a client never has to show a raw ref such as `local::Some_Model-Q6_K_L`.

## Methods (static)

- `rows(router)` -> `[{ ref, label, name, isLocal }]`. `label` is the picker's full label ("Local · Qwen 27B");
  `name` is the model alone (the row's `displayName`, else its label), for a place with little room.
- `find(router, ref)` -> the row or null.
- `nameOf(router, ref)` -> the listed model's name, else the ref itself.
- `defaultRef(router)` -> `router.listModels().defaultRef` or null (it was `TerminalAgents.defaultModel`).
