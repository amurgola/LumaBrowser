# People and contexts

The People tab of the Dashboard is where the Hub keeps who is who: the
people who reach you, the contexts (companies, areas of your life) you
work across, how the two meet, and what passed with each of them, day by
day. It sits beside the widget grid; the Dashboard shows the tab only
because the Hub adds it.

It arrived with Hub add-on version 1.1.0 (`extensions/personal-hub/manifest.js`).
The Hub ships as its own add-on, so an installed app only offers the update
when that version is higher than the copy it has.

## The model

- **One person, many identities.** A person is one record however many
  ways they reach you: each address is an identity wherever it shows up,
  and a name on a chat app is one identity per workspace (Casey on the
  Vendera Slack and Casey on the Artella Slack). Items are kept with the
  identity they came through, so splitting a person off loses nothing.
- **Ties to contexts, with a role.** A person can be tied to several
  contexts, each with a role and optional start and end days: Casey is CTO
  at Vendera, an advisor at Artella and a contractor at PulseLayer. One tie
  is the primary (it is also what Settings calls Belongs to).
- **Context lives on the address and on the item, not on the person.** You
  can say which context an address belongs to; mail from it is filed there,
  whatever mailbox it lands in and whatever the person's primary context
  is. An address several people send through (a team mailbox, one that
  serves two companies) can be marked shared: it never joins people into
  one, and where its mail goes is decided by the rules.
- **Relations.** People relate to you and to each other with a label and
  its other side: Casey is your boss (you are Casey's report) and your
  friend; Linda reports to Casey.
- **Merges can be undone exactly**, and a pair you said are different
  people is never suggested again, nor joined by the Hub on its own.
- **To sort.** People the Hub has seen but you have not placed wait under
  To sort, with the pairs that may be one person and the evidence for each.
  Nothing there asks for attention.

## How an item is filed

In this order: a context an automation named; a conversation rule (a shared
channel such as #artella in the Vendera Slack belongs to Artella whoever
writes in it); a word in a mail's subject; then, for mail and direct
messages only, the person: the context you gave the address it came
through, else where it arrived when that is one of the person's contexts,
else their primary context; then the link, tab, domain and app.

## The page

- A list of people and contexts with a search and a choice of one context.
- A person or a context opens on **Activity**, what passed with them, right
  under the name; **Details** is one click away. Someone still to sort
  opens on Details instead. A small graph of what they connect to sits
  beside either.
- A person's Details: what they are to you, their contexts with roles (and
  the context their description puts them in, with one click to make it a
  real tie), relations, every identity grouped by context (give it a
  context, mark it shared, move it to another person or split it off), what
  the assistant knows about them (the same About form as Settings), merges
  with Undo.
- A context: its activity card when there is one and its timeline; under
  Details, everyone whose mail and direct messages are filed there: the
  people tied to it with their roles, and those filed there from their
  description ("Vendera Employee"), marked as such, with one click to make
  it a tie. Its rules and sources use the same editor as Settings.
- To sort: the pairs that may be one person first, then the people only
  seen, most seen first; the rest are counted once in words, and the search
  finds anyone.
- On a phone (the Dashboard shared through Network Sharing) the page shows
  the list first, then what you open, with a way back. The widget grid
  there is one column in your layout's order, without Edit: widgets are
  arranged on a computer.
- The timeline: what passed, by day, newest first: messages and mail (each
  conversation once per day, with who sent it through which address and a
  badge per context it touches), meetings and task comments. Narrow it to
  one channel, context or address, or pick a day. Nothing is summarised for
  it; existing summary cards are shown where they exist.

The chat's assistant reads the same data through `hub_get_contact` ("who
is Casey") and `hub_contact_timeline` ("what did Casey and I talk about on
Tuesday"), and the Who is who part of "@dashboard" names each person's
contexts with their roles.

Settings > Hub > People and Contexts keep working as before and share their
code with this page.

## Later

A relationship assistant may one day sit on top of this (a birthday coming
up, a note after a loss, someone important you have not written to in a
while). None of it is built. So that the model does not stand in its way:

- how often to keep in touch must be something you switch on per person,
  never assumed;
- "nothing known" must stay different from "no contact": the Hub only sees
  what reaches this browser;
- a life event is one dated record on a person, not free text;
- every nudge must be possible to snooze or dismiss.

Developer pages: [ContactService](../extensions/personal-hub/contacts/ContactService.md),
[AffiliationService](../extensions/personal-hub/contacts/AffiliationService.md),
[RelationService](../extensions/personal-hub/contacts/RelationService.md),
[ContactMerge](../extensions/personal-hub/contacts/ContactMerge.md),
[ContextService](../extensions/personal-hub/context/ContextService.md),
[TimelineService](../extensions/personal-hub/timeline/TimelineService.md),
[HubPeoplePage](../extensions/personal-hub/ui/pages/HubPeoplePage.md),
[DashboardTabs](../core/dashboard/ui/js/DashboardTabs.md).
