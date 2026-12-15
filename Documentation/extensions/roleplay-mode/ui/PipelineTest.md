# PipelineTest

`extensions/roleplay-mode/ui/PipelineTest.js`

The image pipeline self-test behind the setup form's Diagnostics button: runs the roleplay image flow (scene, face, angry, full body, in-scene composite) on the models picked in the form with a throwaway character, times each step and shows the pictures and timings in [PipelineResultsView](PipelineResultsView.md). Entirely client-side through `LumaChatExt.generateImage`.

An ES module of the chat page, imported by the [chat-ui](../chat-ui.md) entry and published in the manifest's `chatUi.assets`.

## Members

- `PipelineTest.run(api, rootModel, setStatus)`: runs the five steps, reporting each through `setStatus`.
- `STEP_COUNT`.
