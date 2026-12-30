# setup-ui.js, setup-ui.css (chatterbox-voice)

`extensions/chatterbox-voice/setup-ui.js`, `extensions/chatterbox-voice/setup-ui.css`

The Setup area's "Voice cloning" tab. `setup-ui.js` is an ES module entry (the Setup tab host loads a file with
top-level `import` as a module, bundled or installed) that calls
[VoiceCloningTab](ui/VoiceCloningTab.md)`.register(window)`, which registers
`{ id: 'chatterbox-voice', label: 'Voice cloning', mount }` with `window.LumaSetupExt` (logs
"[chatterbox-voice] LumaSetupExt not present" without the host).

The pane is one ResonantJs view, split over the add-on's `ui/` folder (all listed in the manifest's
`setupTab.assets`, since the asset gate serves only declared files):

- [VoiceCloningTab](ui/VoiceCloningTab.md): the view, its actions, polling, notice and form flow.
- [EnginePanel](ui/EnginePanel.md): the engine and models panel.
- [VoiceCard](ui/VoiceCard.md): a voice card and the list's empty sentence.
- [VoiceForm](ui/VoiceForm.md): the create / edit form.
- [ClipRecorder](ui/ClipRecorder.md), [ClipTransport](ui/ClipTransport.md), [ClipAudio](ui/ClipAudio.md): the
  microphone capture, the clip's play / stop transport and the audio maths.

A poll or an action re-reads `status` and updates the values; cards, rows and the open form keep their elements
(the form keeps what was typed).

## Behaviour

- Engine and models panel from `status`: audio.cpp runtimes (Install, Use,
  Remove) and Chatterbox models (Download, Cancel, Delete) with progress while
  a job runs (polled every 700 ms); a CPU-build warning.
- Voice cards (the built-in Chatterbox Turbo when available, then cloned
  voices): Play clip, Preview, Use in chat / In use, Edit, Delete (confirmed).
  Preview and Play clip turn into their own stop button while they run
  (`Stop (synthesizing…)`, `Stop preview`, `Stop clip`), and one card sound
  plays at a time.
- The add/edit form takes a reference clip from a file or a microphone
  recording (up to 30 s), decodes it with Web Audio, mixes to mono, resamples
  to 24 kHz and sends a 16-bit WAV as base64; it can transcribe and analyse
  the clip.
- Every action goes through `api.invoke(action, payload)` (`status`,
  `runtime.*`, `model.*`, `voices.*`); a failure becomes a warn notice.

## Globals

Reads `window.LumaSetupExt`, `window.LumaModal`, `AudioContext`, `Audio`,
`navigator.mediaDevices`. Injects
`<link id="cv-css" href="/llm-ui/ext/chatterbox-voice/setup-ui.css">`, which is on tokens.css per the [design system](../../ui/DesignSystem.md) (no fallback greys or greens; the active chip is neutral).

## setup-ui.css

The look is unchanged. Rules that were inline styles moved here (`.cv-cpu-note`, `.cv-file-btn`, `.cv-file-input`,
`.cv-trim`, `.cv-trim-input`, `.cv-transcribe`, `.cv-make-default`); `.cv-engine-item` and `.cv-engine-rows` are
`display: contents` drawing wrappers. `.cv-row:first-of-type { border-top: 0 }` was removed: it never matched
(the column's first `div` is its `.cv-sub` title) and would have matched inside the wrappers.

## KittenTTS 2 (2026-10-22)

- The models column is titled "Voice models"; a row shows its `licenseNote`
  (the Stellon Labs commercial terms) under the description and a
  `luma-form-err` line with `runtimeNote` when the installed audio.cpp predates
  the model. Installed engine rows gain a "Reinstall" button (`runtime.install`)
  for that case.
- The header lists `attributions` as chips ("Powered by KittenML") while the
  model is downloaded, as its license requires.
- A "KittenTTS 2" built-in card appears when `kitten.available`, with a
  `select[data-kitten-preset]` of `kitten.groups` (optgroups) that invokes
  `kitten.preset { name }`; Preview and "Use in chat" send voice id `kitten`.
- With two cloning models downloaded, a "Clone with" row
  (`select[data-clone-model]`) invokes `clone.model { id }`.
- The form notes that the transcript is required by KittenTTS 2.
