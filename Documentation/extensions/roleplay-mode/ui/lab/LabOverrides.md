# LabOverrides

`extensions/roleplay-mode/ui/lab/LabOverrides.js`

The Roleplay Lab's per-step overrides: the prompt and params a user edited on a step card, sent with every run and regenerate as `{ [stepKey]: { prompt, steps, sampler, ... } }`. A cleared field drops its override, and a step with none left drops out. No DOM.

## Members

- `PARAMS`: the tunable params and their control (`steps`, `sampler`, `scheduler`, `strength`, `cfgScale`, `seed`; numbers with min, max and step, selects with their options, `''` being the default).
- `all()`, `has(stepKey, key)`, `value(stepKey, key)`.
- `setParam(stepKey, param, raw)`: `''` clears, a number is held inside the param's range; returns what the field shows.
- `setPrompt(stepKey, text, original)`: the step's own prompt again clears the override.
