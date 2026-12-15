# ReplyPolicyView

`extensions/personal-hub/ui/pages/ReplyPolicyView.js`

The quiet "Assistant replies" section of a person's page on the People tab
([PersonView](PersonView.md), Details): what the assistant may say to this
person for the user (workstream E of the Hub Focus Assistant).

- **Replies are off** (only while `AssistantSettings.repliesEnabled` is off):
  "Replies are off: the assistant writes to nobody." The master switch is
  never flipped from one person's page: the line has one quiet link,
  `Assistant settings` (`.hub-pp-link.hub-pp-settings`), that asks the page
  to open the assistant's settings (`page.openSettings('assistant')`, the
  Dashboard settings panel on its Assistant pane, where the switch lives in
  [AssistantSection](../settings/AssistantSection.md)).
- **May say:** the mode. Silent (default) is the first choice and is what a
  person with no policy shows; then Ask them for detail, Acknowledge, Full
  reply.
- **I have told them the assistant may write:** the has-been-told switch,
  which only the user sets. While it is off a quiet note says nothing is sent
  before they were told.
- **Channels:** one row per channel the merged contact actually has (the
  thread they wrote in, Mail with their address, Text message with their
  Messages name or number), each Allowed, Not used or Never. A person with no
  policy shows the thread they wrote in as allowed, which is what applies
  once a mode is chosen.
- **Tone notes:** one line with its visible label, like the rows above it.
- **Sent to them:** what the assistant sent (purpose, channel, when, the
  text), a failure with its reason; "Nothing sent to them yet." otherwise.

Every change saves the whole policy through `ReplyService.savePolicy`, a
setup name, so it goes on the door's setup tier
([AssistantTier](../AssistantTier.md)); `Saved.` shows on the page's notice
line. A refusal (a remote device: "Set up the Hub assistant on the host
computer: it decides what is sent in your name.") reloads the section and
shows on the line that was changed (`[data-line]`: `mode`, `told`,
`channel:<Channel>`, `tone`) as a `role="alert"` error. The section is hidden
(the `hidden` attribute) until the assistant answers. While the assistant is
off it shows one [AssistantOffNote](../widgets/AssistantOffNote.md) (its row
template; `OFF_TEXT`: `The assistant is off. What it may say to them for
you, and whether they are a priority, are set here once it is on.`, its
button opening the settings like the link above); with no assistant at all
the section stays hidden, so the People page looks unchanged without it.
Uses the People page's own classes (`hub-pp-*`); no styles of its own.

## How it is built

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md)
whose markup is the whole section ([PeopleTemplates](PeopleTemplates.md)
`section`). Its body is one keyed list of lines by kind (`LINES`: the off
note, `switch`, `mode`, `told`, `channel`, `tone`, `sentHead`, `sentNone`,
`sent`); every control is bound to its line and the handler reads the line.
A refusal is the line's `errors` list (PeopleTemplates `ERRORS`), so only a
refused line carries an error element. The stored policy is kept on the
view (`_policy`), never read back from the controls.

## Calls (through the People page's `call`)

- `call('assistant', 'ReplyService.personPage', [contactId])` ->
  `{ repliesEnabled, policy, channels: [{ channel, via }], sent }`
- `call('assistantSetup', 'ReplyService.savePolicy', [policy])`
- `call('assistant', 'AssistantSettingsRepository.load', [])` when the first
  call fails, to tell off from absent.

## Methods

- `new ReplyPolicyView(page)`: the page's `{ call, act, notify, openSettings? }`.
- `mount(host)` -> this: draws the section, hidden, into host.
- `show(contactId)` -> a promise: loads the person's section. Another person
  hides it while loading; the same person (a reload) keeps it as it was until
  the answer replaces it.
