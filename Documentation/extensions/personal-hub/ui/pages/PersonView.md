# PersonView

`extensions/personal-hub/ui/pages/PersonView.js`

One person on the People page ([HubPeoplePage](HubPeoplePage.md)), from
`personDetail` ([ContactDetail](../../contacts/ContactDetail.md)). The head
carries the Activity / Details switch ([DetailSwitch](DetailSwitch.md)):
Activity is the timeline, right under the name; Details is everything from
Contexts to Merged below. The graph is a side column (sticky, 320 px)
beside either; on a narrow screen it drops under Details and is left out of
Activity, so the timeline starts right under the name there too.

- **Head:** the name (click to rename in place, Enter or leaving the field
  saves, Escape cancels), Confirm while the person is still to sort, and
  "Same person as..." (merges the chosen contact into this one; it can be
  undone below). Under it one line: what they are to the user and their
  primary role and context ("Your boss. CTO at Vendera").
- **Contexts:** each tie with its role (saved on change), the Primary
  choice, and since and until days, shown when one is set (else a quiet
  Dates button brings them up); Remove; and a row to add a context with a
  role. A context filing gives them only from their description (or a
  Belongs to with no tie, `detail.described`) shows as one more row, "From
  their description: ..." with Make it a tie.
- **Relations:** "Your boss", "Manager of Linda" (a link), Remove; a row
  "<name> is [what] of [You or a person]" with the named pairs and
  "something else" (a label and its other side).
- **Reaches you through:** the identities, grouped by the context the user
  gave each (else "Seen in ..." or "No context"), each with its apps, how
  many messages and when last; its own context (a choice), Shared, and
  "Move to..." another person or, with more than one identity, a new
  person of its own (a split).
- **About:** the form Settings > Hub > People shows
  ([ContactAbout](../settings/ContactAbout.md)), without Belongs to, which
  the Contexts section above replaces here.
- **Assistant replies:** what the assistant may say to them for the user
  ([ReplyPolicyView](ReplyPolicyView.md)): the mode, the "I have told them"
  switch, each channel they have, tone notes and what was sent. Shown only
  when the assistant answers; while it is off, one line saying so with
  `Assistant settings` (through the page's `openSettings`).
- **Hand-offs:** one switch, "Can take hand-offs" ([HandOffMarkView](HandOffMarkView.md)), right after
  Assistant replies; for any contact, only while the assistant answers (otherwise
  the section stays hidden).
- **Merged into this person:** each merge with Undo (only while any).
- The graph around them ([LocalGraph](LocalGraph.md)); clicking a context
  or a person opens it.
- **Timeline** ([TimelineView](TimelineView.md)).

## How it is built

One [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md).
Each section's lines are one keyed list drawn with `res-use-by="kind"`, so
all lines stay siblings and `.hub-pp-line:last-child` keeps its meaning:
Contexts (`tie`, `described`, `empty`, `adder`), Relations (`relation`,
`adder`), Reaches you through (`group`, `identity`). Inputs and selects are
bound to their row (`role`, `startsOn`, `contextId`, `shared`, ...) and a
handler reads the row, never the control. The shared shapes (section,
swatch, identity block, Make it a tie, group heading) come from
[PeopleTemplates](PeopleTemplates.md). Slots marked `res-scope` hold what
others draw: the timeline's element, ContactAbout's form
(`about.mount(slot, contact, kinds, [])`), the replies and hand-offs views
(mounted once, `show` on every reload) and the graph (drawn again on every
reload).

## Methods

- `new PersonView(page)`: the page's `{ call, act, open, notify, refresh,
  contexts, index, about, timeline }`.
- `mount(host)` -> this; `show(detail, mode, onMode)` gives it a person (or
  the same person again after a reload); `mode` is the pane to show,
  `onMode(mode)` hears a switch.
