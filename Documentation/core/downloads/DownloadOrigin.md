# DownloadOrigin

`core/downloads/DownloadOrigin.js`

Where a model download comes from, by name, with the page a person would open for it.

- `ofLink(link)` -> `{ origin, url }`: a file link on Hugging Face names its repository page; a CivitAI link is "CivitAI"; any other link is its own, with `origin` `''` (the views show its site).
- `huggingFaceRepo(repoId)`, `civitaiModel(modelId, versionId?)`.
