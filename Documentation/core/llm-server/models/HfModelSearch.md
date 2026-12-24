# HfModelSearch

`core/llm-server/models/HfModelSearch.js`

Searches the HuggingFace Hub for GGUF repos, or MLX repos in MLX mode, and brings back the Hub's GGUF summary with each row.

## Methods

- `HfModelSearch.search({ query = '', sort = 'trending', limit = 20, signal, mlx = false, tag = null })`
  returns `[{ repoId, author, name, downloads, likes, trendingScore, updatedAt, gated, pipelineTag, architecture, paramsB, maxContext }]`,
  dropping rows with no id. `sort` is one of `trending|downloads|likes|lastModified` (`SORTS` maps them
  to the Hub's `trendingScore`, `downloads`, `likes`, `lastModified`; anything else falls back to trending);
  `limit` is clamped to 1..100; results are descending. `sortField(sort)` is that mapping.
- In GGUF mode the request carries `expand[]` for `GGUF_FIELDS` (downloads, likes, lastModified, gated, gguf,
  pipeline_tag, trendingScore); the `gguf` summary gives `architecture`, `paramsB` (`total / 1e9`) and
  `maxContext`. MLX rows have no summary, so those fields are null.

## Why

`filter=gguf` is the model-card tag and reliably returns GGUF-only repos.
`library=gguf` does not constrain results when combined with `search`; it
leaks base safetensors repos that then expand to "no quants found".
`filter=mlx` is the MLX equivalent. The formats are mutually exclusive, so
`mlx` is a mode switch. `tag` is a third mode: the repos carrying a framework's own tag (`filter=<tag>`,
such as `basalt`), with the query verbatim and no GGUF fields, like MLX.

For GGUF the query gets " gguf" appended (unless already present) to bias
ranking toward quant repos, which name themselves `...-GGUF`. MLX repos carry
no format token in the name, so the MLX query stays verbatim.

Trending is the default because the all-time download order is dominated by
old quants and non-chat GGUFs (speech, embedding, diffusion); the summary
fields let [HfModelFilter](HfModelFilter.md) hide those and badge the rest
without opening each repo. With `expand[]` the Hub answers only the fields
asked for, which is why every needed field is listed.

## Recent repos only (2026-12-24)

`search({ ..., days, now })` keeps the answer to repos first published in the last `days` days.

- The Hub's listing has no date filter (a `createdAfter` parameter is ignored) and no download count for a chosen
  period: `downloads` is the last 30 days, `trendingScore` is the Hub's own recent-activity score. Checked against
  the live API on 2026-12-24.
- So a windowed search reads one long page of the chosen sort (`WINDOW_LIMIT`, 1,000 rows, about half a second and
  10 MB) and keeps the rows whose `createdAt` is inside the window (`publishedWithin`). `limit` does not bound that
  page; the caller trims the answer.
- For a repo published in the last 30 days its download count is all from inside the window, so "most downloaded,
  last 7 days" is exact for new releases. A repo older than the window never shows, however many downloads it had
  this week.
- A new repo below the top 1,000 of its sort is missed. On 2026-12-24 the top 1,000 by downloads held 40 repos from
  the last 7 days, by trending 311.
- `createdAt` joined `GGUF_FIELDS` and every row carries it. `windowDays(days)` reads the argument: a whole positive
  number, else 0 (any age).
