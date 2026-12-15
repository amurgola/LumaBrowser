# ReplyService

`extensions/personal-hub/assistant/reply/ReplyService.js`

The reply layer (workstream E): lets the assistant answer senders within each person's ReplyPolicy (P6: the default is silent). The policy belongs to the merged contact, so every address and handle the person has is covered. A person with no policy gets nothing and the user gets one ruling request; a person the user has not told yet gets nothing. Every message opens with the disclosure line and is logged.

This is the one place that decides whether anything may be said to a person, and what. Sending itself goes through [ReplySender](ReplySender.md) and its channel adapters.

## Contract

```text
Contract (frozen; E fills in this class):
  policyFor(contactId) -> ReplyPolicy | null
  savePolicy(policy) -> ReplyPolicy (also how the answer to a ReplyPermission request is stored).
  reply({ item, purpose, text?, contactId? }) -> Promise<{ sent: SentReply | null, blocked: ReplyBlockReason |
    null }>
    contactId defaults to item.contactId. purpose is a ReplyPurpose; text defaults by purpose (Hold and
    AskForDetail: settings.hold()). Checks in order: a contact (NoContact), a policy (NoPolicy: asks once through
    RulingRequestService, kind ReplyPermission, delivery Boundary, dedupeKey 'reply-permission:<contactId>'),
    personTold (NotTold), mode not Silent (Silent), the mode allows the purpose (AskForDetail allows Hold,
    AskForDetail, KnownIssue; Acknowledge adds Acknowledge; FullReply allows all; Handoff needs Acknowledge or
    more) (NotAllowedByMode), an allowed and never-forbidden channel that reaches the person, the thread they
    used first (NoChannel), then sends through ReplySender (SendFailed). The text always starts with the
    disclosure (the policy's, else settings.disclosure()). Stores a SentReply for a send or a failure; emits
    ReplySent { reply } or ReplyBlocked { contactId, itemId, reason }.
Never: writes to someone without a policy, before they were told, on a never channel, or as if it were the user.
```

## The checks, in order

1. **RepliesOff** (addition): `AssistantSettings.repliesEnabled` is off (the default). Nothing is sent and no
   question is asked, so a fresh install says nothing to anyone.
2. **NotAPerson** (addition): the item's source kind is not Person (a monitor, a check, a platform), or its text
   contains the disclosure line (the assistant's own words coming back).
3. **NoContact**: no merged contact.
4. **NoPolicy**: the person has no policy. One [ReplyPermission](ReplyPermission.md) request is raised (Boundary,
   `reply-permission:<contactId>`); an open one is not repeated (D dedupes) and an answered one is never asked
   again (`settled`), even when no policy came of it.
5. **NotTold**: the user has not marked that they told the person.
6. **Silent**: the mode is Silent.
7. **NotAllowedByMode**: the purpose needs a higher mode ([ReplyLadder](ReplyLadder.md), the ladder as data).
8. **AlreadyReplied** (addition): any earlier attempt for the same item and purpose (sent or failed, since a failure
   may still have gone out); for the known-issue line (KnownIssue), any earlier KnownIssue attempt to this person
   about an item of the same incident (read through `items`), so a person who writes three times about one open
   problem is told once; or, for a hold (Hold or AskForDetail), any hold sent to this person in the last
   `HOLD_QUIET_HOURS` (12), so a sender answering the hold is not held off again.
9. **NoDisclosure** (addition): the assistant name does not say plainly that it is an AI or an assistant, equals the
   user's name, or the disclosure line does not contain it. The policy's own disclosure is used when it names the
   assistant, else the settings' line.
10. **NoText** (addition): a purpose with no standard wording (Acknowledge, FullReply, Handoff) and no text. Hold
    and AskForDetail use the settings' hold line; KnownIssue uses the settings' known-issue line
    (`AssistantSettings.knownIssue()`). The layer never makes up text.
11. **NoChannel**: no usable channel reaches the person. The thread they wrote in comes first when allowed; else the
    allowed channels in the policy's order; a channel marked never is never used.
12. **SendFailed**: the route did not confirm the message. A `SentReply` with status Failed and the route's error
    is stored and `ReplyBlocked` carries `error` and `replyId`.

Every text starts with the disclosure; a given text that already starts with it is not doubled. Replies run one at a
time, so two at once for one item cannot both pass the duplicate check. A sent reply is stored with the item's id
and `threadId` (the route's thread, else the item's Hub thread) and emits `ReplySent { reply }`.

## Merges and splits

- Merge: `contactsMerged(intoId, fromId)` ([ReplyPolicyMerge](ReplyPolicyMerge.md)). Both had a policy: the stricter
  wins field by field (the lower mode, only channels both allowed, every never of either, told only when both were
  told). Only the absorbed one had a policy: the joined person takes it. The absorbed contact's own row stays, so an
  undo of the merge gives that person their policy back (the joined person keeps the stricter one).
- Split: nothing to do. The identity split off is a new contact with no policy (silent, asked once); the person it
  left keeps theirs.

## Construction

`constructor({ policies, replies, sender, requests, settings, bus, now = () => new Date(), channels = null, items = null })`:
policies: [ReplyPolicyRepository](ReplyPolicyRepository.md); replies: [SentReplyRepository](SentReplyRepository.md);
sender: [ReplySender](ReplySender.md); requests: RulingRequestService (D); settings: AssistantSettingsRepository;
bus: AssistantEventBus; now(); channels: [ContactChannels](ContactChannels.md) (for the person's page; optional);
items: [InboundItemRepository](../signals/InboundItemRepository.md) (which incident an earlier reply was about;
optional: without it the known-issue line is held back per item only).

## Methods

- `policyFor(contactId)`
- `savePolicy(policy)`: a channel marked never leaves the allowed list; told stamps `toldAt` (untold clears it);
  `decidedAt` is kept from the first save.
- `reply({ item, purpose, text?, contactId? })`
- `handleRuling(request)` (addition): an answered ReplyPermission request this layer asked becomes the person's
  policy (the chosen mode, the thread they wrote in only, not told), unless the user set one meanwhile. Anything
  else returns null.
- `contactsMerged(intoId, fromId)` (addition): see Merges and splits.
- `personPage(contactId)` (addition): `{ repliesEnabled, policy, channels: [{ channel, via }], sent }` for the
  person's page.
- `setRepliesEnabled(on)` (addition): the master switch; `{ repliesEnabled }`.

## Wiring

For integration (H). Nothing here is constructed until then.

**Construct** (only when `AssistantSettings.enabled`):

```js
const channels = new ContactChannels({ contacts });                       // the Hub's ContactService
const feedItem = (threadId) => hubService.feedItem(threadId);             // see "Hub changes" below
const tabs = sessionTabs;                                                 // the Hub's SessionTabs
const locator = conversationLocator;                                      // the Hub's ConversationLocator (with its lists)
const sender = new ReplySender({ adapters: [
  new SlackThreadAdapter({ browser, tabs, locator, feedItem }),
  new MailThreadAdapter({ browser, tabs, locator, feedItem }),
  new ClickUpCommentAdapter({ tasks: taskRepository, sources: taskSourceRepository, secrets }),  // the board's
  new MailboxAdapter({ browser, tabs, channels }),
  new TextMessageAdapter({ browser, tabs, channels }),
] });
const replies = new ReplyService({
  policies: new ReplyPolicyRepository(db), replies: new SentReplyRepository(db), sender,
  requests: rulingRequestService, settings: assistantSettingsRepository, bus, now, channels,
  items: inboundItemRepository,
});
```

The adapter order matters only within the SameThread channel (the first that reaches the item is used); each one
reaches only its own app, so any order works.

**Events to subscribe** (on the one bus):

- `ItemTriaged` with `triage.needsDetail`: `replies.reply({ item, purpose: 'AskForDetail' })`, then B's
  `markAsked(item.id)` only when `sent` is not null.
- `RulingAnswered` with `request.requestedBy === 'Reply'`: `replies.handleRuling(request)`.
- K's ReachOut hand-off: `replies.reply({ item, purpose: 'Handoff', contactId, text })` (K gives the text; the
  person's mode must be Acknowledge or more).

**Correlation (J), so the answer comes back attached to the original item (done-when 1):** when an item from a
person arrives, read `SentReplyRepository.sentSince(item.contactId, since, ReplyLadder.HOLDS)` (newest first;
since: J's own window, at least `ReplyService.HOLD_QUIET_HOURS`). A reply whose `threadId` equals the new item's
`threadId` is the answer's thread for certain (the same-thread routes return the item's Hub thread); for a mail or
text route the answer arrives in a new thread, so the newest hold to that person is the match. Attach the new
item to the held item's incident or task (`reply.itemId`). The reply layer itself never answers that answer with
another hold (AlreadyReplied).

**Merges:** call `replies.contactsMerged(intoId, fromId)` after every contact merge: `HubService.mergeContacts`
(the People page and the `hub_merge_contacts` tool) and `ContactService.join` when `ContactTidy` joins contacts on
its own. The Hub's `contact.changed` event does not carry `fromId`, so it cannot be used for this. Splits and undos
need nothing.

**Hub changes integration has to make (not made here, they are shared files):**

- A public `HubService.feedItem(threadId)` returning what the private `_feedItem` returns (the feed item with its
  `lastNotification`), for the Slack and mail thread routes.
- The `call('assistant', 'ReplyService.<method>', [args])` door for the People page: `personPage` and `savePolicy`
  only. The person's page never flips the master switch.
- The settings row for `repliesEnabled` in workstream F's
  `ui/settings/AssistantSection.js` (Settings > Hub), which calls `setRepliesEnabled(on)`.
  It is the only place the switch is turned on or off.
- A way from the person's "Replies are off" line to that row. The page's views get no host today
  ([HubSettingsPanel](../../ui/widgets/HubSettingsPanel.md) `open(host, pane)` needs one, and its panes are
  summary, contexts and people, with no assistant pane), so the line has no action. Integration adds an
  `assistant` pane to HubSettingsPanel for AssistantSection, gives the People page an opener for it (for example
  `page.openSettings('assistant')` calling `HubSettingsPanel.open(host, 'assistant', doc)`), and puts a quiet link
  to it on the line in `ReplyPolicyView._switchLine`.

**Renderer:** the person's page ([ReplyPolicyView](../../ui/pages/ReplyPolicyView.md)) needs no event; it reloads
on its own changes. Nothing reaches the focus screen except the ReplyPermission request (through D).

**MCP tools and routes:** none wanted. The reply layer must not be reachable by a tool that could make it send.

**Startup and shutdown:** nothing.

**Work log (G):** `ReplySent { reply }` and `ReplyBlocked { contactId, itemId, reason, error?, replyId? }`.

## A person the Hub has never seen

A message of the user's own (no item: a hand-off or a nudge) to a contact with no identity at all (`ContactChannels.everSeen` is false: someone added by name from the hand-off card) is blocked as `NoContact` before the policy check, so the user reads "The assistant has no way to reach this person." and is not asked whether the assistant may write to someone it could not reach anyway.
