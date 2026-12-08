# PdfParagraphs

`core/shared/content/PdfParagraphs.js`

Rebuilds readable paragraphs from one PDF page's pdfjs text items. The item
joiner [PdfText](PdfText.md) hands to [PdfDocument](PdfDocument.md).

## Methods (static)

- `join(items)`: the page's text, paragraphs separated by a blank line.
  - Items whose baselines differ by less than half the text height share a line
    (so a superscript stays put); a space is added between items with a visible
    gap and no whitespace of their own. Blank items and end-of-line markers
    never place a line (their positions are unreliable).
  - Lines join with a space; a line ending in a hyphen joins the next with no
    space and keeps the hyphen.
  - A new paragraph starts at a downward gap more than 1.25 times the page's
    median line spacing, at a jump up the page (a new column), at a change of
    text height over 15% (heading, footnote), or after a line that stops more
    than 15% of the paragraph's width short of its right edge.

## Why

pdfjs gives positioned fragments, not paragraphs; hard-wrapped lines read badly
and break `find` on phrases that wrap. The hyphen is kept because a line-end
hyphen is a compound ("previously-estimated", "low-quality") more often than a
split word, and a kept hyphen loses nothing. Checked on a 43-page working paper
(AAWE WP 142): abstract, keywords and footnotes come out as separate paragraphs.
