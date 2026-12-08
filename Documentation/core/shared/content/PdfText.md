# PdfText

`core/shared/content/PdfText.js`

Reads a PDF's bytes into text a model can page through, for
[DocumentText](DocumentText.md).

## Methods (static)

- `read(bytes, { maxChars, load? })` resolves `{ ok: true, text, description,
  cutNote }` or `{ ok: false, problem, detail }`.
  - `text`: every page with text, in order, under a `[Page n]` marker, its
    paragraphs rebuilt by [PdfParagraphs](PdfParagraphs.md). A page with no
    text (a figure, a blank page) leaves no marker.
  - `description`: `PDF document, 43 pages`.
  - `cutNote`: when the text cap stopped reading, "Only pages 1-n of N were
    read: documents are read up to ... characters of text."
  - Problems: `encrypted` (pdfjs `PasswordException`), `corrupt` (any other open
    error, with its message as `detail`), `scanned` (fewer than 20 visible
    characters per page read: images of pages, no text layer).
- `SCANNED_CHARS_PER_PAGE` (20).

## Why

Page markers let the model cite a page and let `find` excerpts show where they
are. A scan gives a useless near-empty text, so it is reported as a problem the
model can act on (find another source) instead of a blank read. A PDF with only
an owner password opens without one, so it reads normally.
