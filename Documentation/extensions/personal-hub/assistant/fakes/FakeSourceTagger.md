# FakeSourceTagger

`extensions/personal-hub/assistant/fakes/FakeSourceTagger.js`

Fake SourceTagger: tags in memory by source key, looksAutomated by a few plain words (alert, exception, no-reply, monitor, down), offerTag asking once per source through the given ruling request service. Emits SourceTagged.

## Construction

`constructor({ requests = null, ...options } = {})`

## Methods

- `tagFor(sourceKey)`
- `tag(fields)`
- `untag(sourceKey)`
- `list()`
- `looksAutomated(item)`
- `offerTag(item)`

Stands in for [SourceTagger](../signals/SourceTagger.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
