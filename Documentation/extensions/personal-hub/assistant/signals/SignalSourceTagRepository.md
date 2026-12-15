# SignalSourceTagRepository

`extensions/personal-hub/assistant/signals/SignalSourceTagRepository.js`

Plain queries over hub_assistant_source_tags: the user's tags on machine sources, found by source key, listed, or of one context.

Table: `hub_assistant_source_tags`, rows as `SignalSourceTag`. The `signal_nature` column (added by I) may be empty on an older row; the model then reads the default nature of the row's kind.

## Methods

- `byKey(sourceKey)`
- `listAll()`
- `forContext(contextId)`
