# SectionSplitter

`extensions/text-editor/writing/SectionSplitter.js`

Cuts a document into sections the reading can keep: at headings (markdown headings, or lines such as "Chapter 12", "Part Two: The Road", "Prologue"), and in long stretches between 2000 and 6000 characters at a line chosen by its own content (its hash), so an edit only moves the cuts near it and the other sections keep their signature and their reading.

## Methods

- `split(text)` -> `[{ position, title, start, end, text, signature }]`: the title is the heading the section falls under; the signature is a hash of the section's text (`.2`, `.3` on repeats).
- `isHeading(line)`: a markdown heading, or a named one without a comma, semicolon or sentence end.
- `MIN_CHARACTERS`, `MAX_CHARACTERS`. A single line longer than the maximum is cut at sentence ends.
