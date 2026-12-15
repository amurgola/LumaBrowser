# HandOffMarkView

`extensions/personal-hub/ui/pages/HandOffMarkView.js`

The quiet "Hand-offs" section of a person's page on the People tab
([PersonView](PersonView.md), Details, right after
[ReplyPolicyView](ReplyPolicyView.md)): one switch, "Can take hand-offs"
("Shown when you hand a task to someone."), saying whether this person is
offered when the user hands a task to someone. The switch's tooltip is the
hint and its accessible name is the label. Marking sends nothing.

- For every contact, whatever its kind, and only while the assistant
  answers; otherwise the section stays hidden (the replies section above
  already says when the assistant is off).
- Read with `DelegationService.handOffPeople` and changed with
  `DelegationService.setHandOffs`, both on the everyday tier
  ([AssistantTier](../AssistantTier.md)).
- A refused change puts the switch back and says why on its line
  (`[data-line="handoffs"] .hub-error`, `role="alert"`).

## How it is built

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md)
whose markup is the whole section ([PeopleTemplates](PeopleTemplates.md)
`section`, hidden while `shown` is false). The line is bound to one object,
`mark: { takes, errors }`: the switch is `UiParts.switch('takes')`
(`role="switch"`, `data-takes-handoffs`), the error is the `errors` list.

## Methods

- `new HandOffMarkView(page)`: the page's `{ call }`.
- `mount(host)` -> this: draws the section, hidden, into host.
- `show(contact)` -> a promise: `{ id }` loads that contact's mark; `null`
  hides the section.
