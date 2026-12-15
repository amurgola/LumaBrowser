# TextTemplate

`extensions/personal-hub/assistant/signals/TextTemplate.js`

The shape of a machine message with its changing parts masked (numbers, times, ids, links, quoted values), so two alerts of the same kind compare equal whatever their values. Used to see a templated source (SourceTagger) and to fold a repeated report into the one it repeats (SignalIntake).

## Methods

- `static of(text)`: the text lowercased, trimmed to 300 characters, with links, UUIDs, ISO times, hex tokens that hold a digit and quoted strings masked, then every run of digits as `#`.
- `static sameShape(text, other)`: true when two different texts share one template that has at least one masked part (the same words twice are not a template).
