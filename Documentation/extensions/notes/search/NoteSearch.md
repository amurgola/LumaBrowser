# NoteSearch

`extensions/notes/search/NoteSearch.js`

Ranks notes for the search box, the `[[` menu and the @ menu: title starting with the words, then a title word starting with them, then the title holding them, then (unless titles only) the text holding them, with that line cut to about 140 characters around the words. Ties by title. No words: titles only gives every note by title, the search box gets nothing.

## Methods

- `find(notes, query, { titlesOnly, limit })` -> `[{ path, title, folder, snippet }]`.
