# HfPageAddress

`core/llm-server/models/HfPageAddress.js`

Reads a Hugging Face page address as a model repo and, for a file view, the file it shows. Used by the page offer ([HfModelSiteSetup](../site-setup/HfModelSiteSetup.md)) to decide whether a tab is a model repo, and by the Search models modal ([HfRepoBrowser](../ipc/HfRepoBrowser.md)) when a Hugging Face address is pasted into its search box.

## Methods

- `HfPageAddress.parse(url)` `{ repoId, file }` or null. Hosts: `huggingface.co`, `www.huggingface.co`, `hf.co`. The first path segment must not be a reserved section (`datasets`, `spaces`, `docs`, `models`, `settings`, `blog`, `papers`, `collections`, `organizations` and the like), and there must be an owner and a name, so dataset, Space, docs, user and organisation pages give null. `file` is the path after `blob/<revision>/` or `resolve/<revision>/`, else null; any other sub-page (`tree/main`, `discussions`) still gives the repo.
- `HfPageAddress.fromText(text)` the same for typed text, also accepting an address without `https://`.
