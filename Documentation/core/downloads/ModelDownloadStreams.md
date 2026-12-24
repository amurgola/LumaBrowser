# ModelDownloadStreams

`core/downloads/ModelDownloadStreams.js`

Which of the app's progress streams are model downloads, and how to read one. `KNOWN` maps a channel to `{ group, label, key(message), skips?(message) }`:

| Channel | Group | Label | One download at a time |
| --- | --- | --- | --- |
| `core.llmServer.modelEvent` | `llm` | Language model | yes |
| `core.llmServer.addonEvent` | `llm-addon` | Add-on model | by add-on id; its nested runtime install is skipped |
| `core.imageServer.modelEvent` | `image` | Image model | yes |
| `core.musicServer.modelEvent` | `music` | Music model | by model id |
| `core.voiceServer.event` | `voice` | Voice model, or Speech recognition model | by scope and id; a runtime scope is skipped |
| `core.groundingServer.event` | `grounding` | Grounding model | by id |

Runtime installs are not downloads of the list. `OPENING` is what a message may open a download with (`start`, `file-start`, `part`, `resume`, `download`, `verify`, `progress`); anything else on a quiet channel is other work (a weights build, a recipe being read) or an echo. `ENDING`: `done`, `finalize`, `error`, `canceled`, `paused`.

## Methods

- `of(channel)`, `label(spec, message)`, `nameIn(message)` (the file, the repository, or the id it runs under).
