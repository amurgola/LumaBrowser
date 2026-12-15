# ReplyPermission

`extensions/personal-hub/assistant/reply/ReplyPermission.js`

The one question the reply layer asks about a new person: may the assistant answer them, and how much. It is asked once per person (an open question is never repeated, and one already answered is never asked again), at the next boundary, through D's RulingRequestService.

- Kind ReplyPermission, delivery Boundary, `dedupeKey` `reply-permission:<contactId>`, `requestedBy` Reply, links `{ contactId, itemId }`.
- Prompt: "May <assistant name> answer <sender> for you? It writes to them only after you mark on their page that you have told them."
- Answers (one tap each): `reply.silent` Keep silent (primary), `reply.askForDetail` Ask them for detail, `reply.acknowledge` Acknowledge, `reply.fullReply` Full reply.
- The answer becomes a policy with that mode, the thread they wrote in as the one allowed channel, and not told; the user widens it and marks them told on their page.

## Construction

`constructor({ requests, settings })`: RulingRequestService, AssistantSettingsRepository.

## Methods

- `static keyFor(contactId)`
- `ask(contactId, item)` -> the request, or null when it was already answered.
- `policyFrom(request)` -> the policy fields, or null for anything but an answered ReplyPermission request.
