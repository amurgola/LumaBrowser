# FakeReplyService

`extensions/personal-hub/assistant/fakes/FakeReplyService.js`

Fake ReplyService: policies in memory and the contract's gate in its simplest form (no contact, no policy (one ReplyPermission request through the given requests service), not told, silent, mode too narrow, no channel), then a send through the given sender (or an always-ok send). The text opens with the settings' disclosure. Emits ReplySent and ReplyBlocked.

## Construction

`constructor({ sender = null, requests = null, settings = AssistantSettings.from({}), ...options } = {})`: sender: a ReplySender (or its fake) or null; requests: a RulingRequestService (or its fake) or null; settings: an AssistantSettings.

## Methods

- `policyFor(contactId)`
- `savePolicy(policy)`
- `reply({ item, purpose, text = null, contactId = null })`

Stands in for [ReplyService](../reply/ReplyService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
