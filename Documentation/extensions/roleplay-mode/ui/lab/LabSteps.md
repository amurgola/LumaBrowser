# LabSteps

`extensions/roleplay-mode/ui/lab/LabSteps.js`

The Roleplay Lab's step list for the run on screen: tunable generateImage steps, compositor previews and the A/B comparison, as live events bring them and as a finished run reports them. No DOM.

## Members

- `LabSteps.fromEvent(event)`: the step of a `lab:step` (as sent), `mode:image-stage` (preview `stage:<name>`), `mode:image` (preview `final`) or `lab:comparison` (`A/B final`) event; null for any other.
- `steps`, `clear()`, `upsert(step)`: adds a step or merges it into the one with its key.
- `finish(result)`: the run's steps replace the list, keeping an image already shown live, then the previews and the comparison the result lacks.
