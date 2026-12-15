# ReplyBlockReason

`extensions/personal-hub/assistant/models/ReplyBlockReason.js`

Why the reply layer sent nothing: the sender is not a known contact, the contact has no policy yet (one ruling request is raised), the user has not told the person yet, the policy is silent, the mode does not allow this kind of message, no allowed channel reaches the person, or the channel failed.

Added by workstream E (additive): replies are switched off for everyone (`AssistantSettings.repliesEnabled`), the item is not a person's message (a machine source, or the assistant's own words coming back), the person was already answered (the same item and purpose, or a hold they are answering), the purpose has no standard wording and no text was given, or the disclosure would not say plainly that an AI wrote.

## Values

`NoContact`, `NoPolicy`, `NotTold`, `Silent`, `NotAllowedByMode`, `NoChannel`, `SendFailed`, `RepliesOff`, `NotAPerson`, `AlreadyReplied`, `NoText`, `NoDisclosure`
