# EnginePanel

`extensions/chatterbox-voice/ui/EnginePanel.js`

The "Engine and models" panel of [VoiceCloningTab](VoiceCloningTab.md): markup, row templates and the view
variables it reads.

## Members

- `EnginePanel.MARKUP`: title with the engine badge, the audio.cpp column (`runtimes`, empty sentence when no build
  exists for the platform), the "Voice models" column (`models`), the "Clone with" row (`select[data-clone-model]`,
  shown with two or more cloning models) and the CPU note.
- `EnginePanel.TEMPLATES`: `cvRuntime` (Use, Reinstall, Remove or Install, disabled while any install runs),
  `cvModel` (Delete, Cancel while it downloads, or Download), `cvNoRuntime`. Each row is followed by its job's
  progress bar and label, or the job's error.
- `EnginePanel.state(status)`: `{ engineBadge, runtimes, models, cloneModels, cloneModelId, cpuBuild }`.
- `EnginePanel.size(bytes)`: "2.0 GB" or "512 MB".
