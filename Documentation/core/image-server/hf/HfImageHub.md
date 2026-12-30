# HfImageHub

`core/image-server/hf/HfImageHub.js`

Reads image model repos from the Hugging Face Hub for the image search: a listing of the repos of one task, and one repo's own facts. Every answer is cut to the fields the image browser reads, so no raw Hub object goes further.

## Methods

- `HfImageHub.search({ query?, kind?, sort?, limit?, days?, signal?, now? })` lists `/api/models` for the pipeline of `kind` (`PIPELINES`: `generate` is `text-to-image`, `edit` is `image-to-image`), in the Hub order of `sort` ([HfModelSearch](../../llm-server/models/HfModelSearch.md)`.sortField`, trending by default), newest direction first, with `search` when a query is given and the `FIELDS` expanded. `limit` is clamped to 1 to 1000. With `days` the page is 1000 rows and is cut to the repos first published in that window (`HfModelSearch.publishedWithin`): the Hub has no date filter.
- `HfImageHub.info(repoId, { signal? })` reads `/api/models/<owner>/<repo>` (two attempts). A bad id throws `HF_BAD_ID`; a gated, private or missing repo rejects with the Hub client's error.
- `HfImageHub.repo(row)` the shape of both: `{ repoId, author, name, downloads, likes, updatedAt, createdAt, gated, pipelineTag, tags, architecture, license, files }`. `architecture` is the one the Hub read from the repo's GGUF files; `license` is the `license:` tag without its prefix; `files` is `[{ path }]` from the Hub's `siblings`, or null when it sent none.
- `HfImageHub.pipelineOf(kind)` the pipeline tag of a kind (an unknown kind is generation).

## Why

`siblings` are asked for with the listing so a search row can already say whether the repo holds a checkpoint file ([HfImageFiles](HfImageFiles.md)). The Hub answers 1000 rows with their file names in under a second (about 3 MB, measured 2026-12-30).
