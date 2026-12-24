# DownloadText

`ui/downloads/DownloadText.js`

Sizes, statuses and percentages the downloads UI shows: the downloads page, the toolbar's downloads popup and its
button. It lives in the page's folder because the page can only load files from there; the shell imports it from
here.

## Methods

- `bytes(n)`, `status(d)`, `percent(d)`, `aggregatePercent(active)` (static).
- `pageStatus(d)`: the page's status, a finished file's size where the popup says "Done".
- `name(d)`: the name the file was saved under (the save dialog may have changed the suggested one).
- `source(d)`: the site a download came from, without `www.`; empty for a `blob:` or `data:` address.

## Globals

None.

## Any kind of download (2026-12-23)

- `status(d)`: a running download shows its phase with its amount ("Part 2 of 5 · 1.20 GB of 4.00 GB"), a paused one "Paused · ...", a failed one its reason ("Failed: Not enough disk space").
- `amount(d)`: bytes, or the share of a download that reports none ("42%").
- `name(d)`: a model keeps the name it was asked for by (it may be saved as a folder).
- `source(d)`: what it is and where it is from ("Language model · Hugging Face"); `site(d)` is the old `source` (the address's host).
- `percent(d)` also counts a paused download and a reported share; `measured(d)`.
