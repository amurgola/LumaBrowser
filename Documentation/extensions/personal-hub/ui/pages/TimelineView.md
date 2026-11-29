# TimelineView

`extensions/personal-hub/ui/pages/TimelineView.js`

The timeline under a person or a context on the People page, over
`contactTimeline` ([TimelineService](../../timeline/TimelineService.md)).

- Days newest first ("Today", "Yesterday", "Tue, Nov 24"), two weeks at a
  time; Earlier loads the two weeks ending on the next day back that has
  anything.
- Chips narrow it to one channel or one context, shown only when there is
  more than one to choose from; a person's timeline also has "Every
  address" to keep one identity.
- A date field, labelled "Go to a day" in visible text at every width (an
  empty date field is a blank box on Android until a day is picked), shows
  one day alone, with Day before and Day after (the nearest days with
  anything) and Recent days.
- Each item: time, app, title, a badge per context it touches, how many
  messages that day (when more than one), who it came through, and its
  latest text. Opening it shows its messages of that day, oldest first,
  with Open (in the session it came from, `openThread`) and Read (the
  conversation at its source, [ThreadSnapshots](../widgets/ThreadSnapshots.md));
  a task comment opens its task.

## Methods

- `new TimelineView({ host, contexts, notify })`.
- `element()`; `show({ contactId } | { contextId })` starts over;
  `reload()` keeps the filters and the day.
