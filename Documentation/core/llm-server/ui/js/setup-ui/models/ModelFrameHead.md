# ModelFrameHead

`core/llm-server/ui/js/setup-ui/models/ModelFrameHead.js`

The heading line of one model frame ([ModelFrames](ModelFrames.md)), carried as the first `heads` entry of the frame's first row, above that row's family heading.

## Methods

- `ModelFrameHead.head(frame, frameworks)`: the head entry `{ key, kind: 'frame', frameKey, parts }`, drawn as `div.model-frame-head[data-model-frame=<frame key>]`. Names come from `frameworks.nameOf` and `frameworks.buildName`; with no store or a store whose `view` is still null they fall back to the ids.
  - `served`: `.model-frame-name` "llama.cpp" and `.model-frame-meta` "11 GGUF models" (what it holds and a plain count; a frame holding two formats says "GGUF and MLX").
  - `missing`: "Basalt: not installed", the count, and one `Install <build name>` row action (`INSTALL_ACT`, `install-runtime`, carrying `runtimeId`), which [ModelsCard](ModelsCard.md) hands to the runtime actions.
  - `unloadable`: one quiet `.model-frame-note`, "No framework on this PC loads these 2 MLX models." (or "this MLX model").
  - `companion`: "Companion files" with "N files, loaded with a model, not on their own".
- `FORMAT_NAMES`: `gguf` GGUF, `mlx` MLX, `ninfer` NInfer, `basalt` Basalt; another format shows its id.

## Why

A frame is a heading, a `--border-soft` hairline and spacing, never a boxed card inside the card (DesignSystem.md); the styles are in `core/llm-server/ui/css/setup-model-frames.css`. Riding on the first row keeps the shared model list ([ModelList](../../models/ModelList.md)) unchanged: its rows already carry a `heads` list. The frame attribute is `data-model-frame`, not `data-framework`, which belongs to the Frameworks card's frames.

## Changes (2026-12-14, structured rows)

`html` became `head` (data); the Install button is a row action instead of a `data-runtime-action` button for the SetupClickRouter.

## Changes (2026-12-24, tabs)

- `ModelFrameHead.label(frame, frameworks)`: the frame's short name for its tab: the framework's name, "Not loadable"
  or "Companion files".
- `ModelFrameHead.summary(frame)`: one line on what the frame holds, the tab's tooltip.

Under tabs ([ModelTabs](ModelTabs.md)) the heading line is drawn only for a frame that is not an installed
framework's: a framework to install (its Install button), the unloadable models and the companion files.
