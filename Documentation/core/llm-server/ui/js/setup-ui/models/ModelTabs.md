# ModelTabs

`core/llm-server/ui/js/setup-ui/models/ModelTabs.js`

The tabs of the Models card's list ([ModelsCard](ModelsCard.md)): one per frame of installed models
([ModelFrames](ModelFrames.md): a framework that runs them, a framework to install, the ones nothing loads, the
companion files) and one for the add-on models ([AddonModels](AddonModels.md)), so only one list is on show at a time.
The owner asked for this on 2026-12-24: with llama.cpp and Basalt models in one list, the second framework's models
sat far down the page. The Frameworks card keeps its own layout (its per-framework selects are worth having side by
side).

## Methods

All static.

- `tabs(groups, frameworks, addons)` -> `[{ key, label, countText, title }]`: `groups` is
  [LlmModelRow](LlmModelRow.md)`.frames()`, `addons` is `{ shown, count }`. The frames keep their order; a tab is named
  by [ModelFrameHead](ModelFrameHead.md)`.label` (the framework's name, "Not loadable", "Companion files") with the
  frame's model count and `ModelFrameHead.summary` as its tooltip. The add-on tab (`ADDONS`, "Add-ons") comes last and
  only while there are add-on models.
- `pick(tabs, wanted, preferred)`: the key to show: `wanted` while a tab has it, else `preferred` (the frame of the
  default model), else the first tab; null without tabs.
- `keyOfModel(groups, rowKey)`: the tab holding a model's row, or null (for `ModelsCard.reveal` and the default tab).
- `rows(group, frameworks, open)`: the rows under a frame's tab, as copies. A framework that is installed gets no
  frame heading (the tab names it); any other frame keeps its heading on the first row, because that line carries the
  Install button or says why the models are apart. A row whose key is in `open` (a Set) is expanded.
