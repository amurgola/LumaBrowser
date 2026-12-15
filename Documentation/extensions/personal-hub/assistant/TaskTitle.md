# TaskTitle

`extensions/personal-hub/assistant/TaskTitle.js`

The title a task made from an inbound item gets: the item's title, else its first non-empty line, else
`From <sender>`, else "Follow up"; at most 120 characters.

## Methods

- `static of(item)`.
